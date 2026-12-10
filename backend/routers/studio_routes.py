import os
import uuid
import json
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import FileResponse, Response
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user
from services.data_studio import parse_uploaded_file, analyze_dataset_profile, clean_dataset, generate_chart_data
from services.data_chat import process_data_chat_query

router = APIRouter(prefix="/api/studio", tags=["AI Data Analysis Studio"])

UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    original_name = file.filename
    ext = original_name.split(".")[-1].lower() if "." in original_name else "csv"
    if ext not in ["csv", "xlsx", "xls", "json", "pdf"]:
        raise HTTPException(status_code=400, detail="Unsupported format. Only CSV, XLSX, XLS, JSON, and PDF are supported.")

    unique_filename = f"{uuid.uuid4().hex}_{original_name}"
    saved_path = os.path.join(UPLOAD_DIR, unique_filename)

    contents = await file.read()
    with open(saved_path, "wb") as f:
        f.write(contents)

    # Ingest and profile
    try:
        df = parse_uploaded_file(saved_path, ext)
        profile = analyze_dataset_profile(df, original_name)
    except Exception as e:
        if os.path.exists(saved_path):
            os.remove(saved_path)
        raise HTTPException(status_code=400, detail=f"Failed to process file: {str(e)}")

    dataset_record = models.Dataset(
        user_id=user.id,
        filename=unique_filename,
        original_name=original_name,
        file_format=ext,
        file_size_bytes=len(contents),
        row_count=profile["dimensions"]["rows"],
        column_count=profile["dimensions"]["columns"],
        summary_json=json.dumps(profile["dimensions"]),
        columns_metadata_json=json.dumps(profile["columns"]),
        quality_metrics_json=json.dumps({
            "quality_score": profile["quality_score"],
            "completeness_pct": profile["completeness_pct"],
            "duplicates": profile["duplicate_rows_count"],
            "outliers": profile["outliers_summary"]
        }),
        file_path=saved_path
    )
    db.add(dataset_record)
    db.commit()
    db.refresh(dataset_record)

    return {
        "status": "success",
        "dataset_id": dataset_record.id,
        "original_name": original_name,
        "file_format": ext,
        "dimensions": profile["dimensions"],
        "quality_score": profile["quality_score"],
        "insights": profile["insights"],
        "suggested_charts": profile["suggested_charts"]
    }

@router.get("/datasets")
def list_datasets(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Analyst & Admin see all, or user sees their own + public demo datasets
    datasets = db.query(models.Dataset).order_by(models.Dataset.created_at.desc()).all()
    results = []
    for d in datasets:
        results.append({
            "id": d.id,
            "original_name": d.original_name,
            "file_format": d.file_format,
            "file_size_bytes": d.file_size_bytes,
            "row_count": d.row_count,
            "column_count": d.column_count,
            "created_at": d.created_at,
            "uploader": d.user.full_name if d.user else "AgriMind Demo Library"
        })
    return results

@router.get("/datasets/{dataset_id}")
def get_dataset_details(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(models.Dataset).filter(models.Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    df = parse_uploaded_file(dataset.file_path, dataset.file_format)
    profile = analyze_dataset_profile(df, dataset.original_name)

    # Return preview (first 25 rows)
    preview = df.head(50).fillna("").to_dict(orient="records")

    return {
        "id": dataset.id,
        "original_name": dataset.original_name,
        "file_format": dataset.file_format,
        "file_size_bytes": dataset.file_size_bytes,
        "row_count": dataset.row_count,
        "column_count": dataset.column_count,
        "preview_data": preview,
        "columns": profile["columns"],
        "quality_metrics": {
            "quality_score": profile["quality_score"],
            "completeness_pct": profile["completeness_pct"],
            "duplicates": profile["duplicate_rows_count"],
            "missing_cells": profile["missing_cells_total"],
            "outliers": profile["outliers_summary"]
        },
        "correlations": profile["correlations"],
        "insights": profile["insights"],
        "suggested_charts": profile["suggested_charts"]
    }

@router.post("/custom-chart")
def create_custom_chart(req: schemas.CustomChartRequest, db: Session = Depends(get_db)):
    dataset = db.query(models.Dataset).filter(models.Dataset.id == req.dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    df = parse_uploaded_file(dataset.file_path, dataset.file_format)
    chart_data = generate_chart_data(
        df=df,
        chart_type=req.chart_type,
        x_axis=req.x_axis,
        y_axis=req.y_axis,
        aggregation=req.aggregation or "sum",
        filter_col=req.filter_column,
        filter_val=req.filter_value
    )

    return {
        "chart_type": req.chart_type,
        "x_axis": req.x_axis,
        "y_axis": req.y_axis,
        "aggregation": req.aggregation,
        "data_points_count": len(chart_data),
        "data": chart_data
    }

@router.post("/clean")
def clean_and_export_dataset(req: schemas.DataCleaningRequest, db: Session = Depends(get_db)):
    dataset = db.query(models.Dataset).filter(models.Dataset.id == req.dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    df = parse_uploaded_file(dataset.file_path, dataset.file_format)
    cleaned_df = clean_dataset(
        df=df,
        drop_duplicates=req.drop_duplicates,
        fill_missing=req.fill_missing or "median",
        remove_outliers_cols=req.remove_outliers_columns
    )

    cleaned_filename = f"cleaned_{dataset.original_name.split('.')[0]}.csv"
    cleaned_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex}_{cleaned_filename}")
    cleaned_df.to_csv(cleaned_path, index=False)

    return {
        "status": "success",
        "original_rows": len(df),
        "cleaned_rows": len(cleaned_df),
        "rows_removed": len(df) - len(cleaned_df),
        "download_url": f"/api/studio/download-file?path={os.path.basename(cleaned_path)}"
    }

@router.get("/download-file")
def download_cleaned_file(path: str = Query(...)):
    full_path = os.path.join(UPLOAD_DIR, os.path.basename(path))
    if not os.path.exists(full_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(full_path, media_type="text/csv", filename=os.path.basename(path))

@router.post("/chat")
def chat_with_data(req: schemas.AIChatRequest, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    dataset = db.query(models.Dataset).filter(models.Dataset.id == req.dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    df = parse_uploaded_file(dataset.file_path, dataset.file_format)
    response_payload = process_data_chat_query(df, req.message, dataset.original_name)

    # Persist in conversation history
    conv_id = req.conversation_id
    if not conv_id:
        conv = models.AIConversation(dataset_id=dataset.id, user_id=user.id, title=req.message[:50])
        db.add(conv)
        db.commit()
        db.refresh(conv)
        conv_id = conv.id

    msg_user = models.AIMessage(conversation_id=conv_id, role="user", content=req.message)
    msg_bot = models.AIMessage(
        conversation_id=conv_id,
        role="assistant",
        content=response_payload["answer"],
        chart_config_json=json.dumps(response_payload.get("chart_config")) if response_payload.get("chart_config") else None,
        metrics_json=json.dumps(response_payload.get("calculations")) if response_payload.get("calculations") else None
    )
    db.add(msg_user)
    db.add(msg_bot)
    db.commit()

    return {
        "conversation_id": conv_id,
        "answer": response_payload["answer"],
        "calculations": response_payload.get("calculations"),
        "chart_config": response_payload.get("chart_config"),
        "relevant_records": response_payload.get("relevant_records")
    }

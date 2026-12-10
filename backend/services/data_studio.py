import os
import json
import re
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from pypdf import PdfReader

def parse_uploaded_file(file_path: str, file_format: str) -> pd.DataFrame:
    """Reads CSV, XLSX, XLS, JSON, or PDF into a Pandas DataFrame."""
    ext = file_format.lower().replace(".", "")
    if ext == "csv":
        # Try common encodings and separators
        try:
            df = pd.read_csv(file_path)
        except Exception:
            try:
                df = pd.read_csv(file_path, sep=";")
            except Exception:
                df = pd.read_csv(file_path, encoding="latin1")
    elif ext in ["xlsx", "xls"]:
        df = pd.read_excel(file_path)
    elif ext == "json":
        try:
            df = pd.read_json(file_path)
        except Exception:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                df = pd.DataFrame(data)
            elif isinstance(data, dict):
                # find first list key
                found_list = False
                for k, v in data.items():
                    if isinstance(v, list) and len(v) > 0 and isinstance(v[0], dict):
                        df = pd.DataFrame(v)
                        found_list = True
                        break
                if not found_list:
                    df = pd.DataFrame([data])
            else:
                df = pd.DataFrame([{"data": str(data)}])
    elif ext == "pdf":
        # Extract tabular text from PDF
        reader = PdfReader(file_path)
        extracted_rows = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                lines = [line.strip() for line in text.split("\n") if line.strip()]
                for line in lines:
                    # Split on comma, tab or multiple spaces
                    parts = re.split(r",|\t|\s{2,}", line)
                    if len(parts) >= 2:
                        extracted_rows.append(parts)
        if extracted_rows and len(extracted_rows) > 1:
            max_len = max(len(r) for r in extracted_rows)
            headers = [f"Col_{i+1}" for i in range(max_len)]
            padded = [r + [""] * (max_len - len(r)) for r in extracted_rows]
            df = pd.DataFrame(padded[1:], columns=padded[0][:max_len])
        else:
            # Fallback sample tabular representation of PDF text
            df = pd.DataFrame({"Text_Line": [line for page in reader.pages for line in page.extract_text().split("\n") if line.strip()]})
    else:
        raise ValueError(f"Unsupported file format: {ext}")
    
    # Normalize column names
    df.columns = [str(c).strip().replace("\n", " ") for c in df.columns]
    return df

def analyze_dataset_profile(df: pd.DataFrame, dataset_name: str = "") -> Dict[str, Any]:
    """Generates comprehensive data profile, quality diagnostics, correlations, and insights."""
    total_rows, total_cols = df.shape
    duplicate_rows_count = int(df.duplicated().sum())

    columns_meta = []
    numeric_cols = []
    categorical_cols = []
    datetime_cols = []
    outlier_summary = {}

    for col in df.columns:
        series = df[col]
        missing_count = int(series.isnull().sum())
        missing_pct = round((missing_count / total_rows) * 100, 2) if total_rows > 0 else 0
        unique_count = int(series.nunique(dropna=True))
        dtype_str = str(series.dtype)

        detected_type = "text"
        is_numeric = False
        outliers_count = 0

        # Check boolean first
        if pd.api.types.is_bool_dtype(series):
            detected_type = "boolean"
        elif pd.api.types.is_numeric_dtype(series):
            detected_type = "numeric"
            is_numeric = True
            numeric_cols.append(col)
            # IQR Outlier Detection
            valid_vals = series.dropna()
            if len(valid_vals) >= 4:
                q1 = float(valid_vals.quantile(0.25))
                q3 = float(valid_vals.quantile(0.75))
                iqr = q3 - q1
                lower_bound = q1 - 1.5 * iqr
                upper_bound = q3 + 1.5 * iqr
                outliers = valid_vals[(valid_vals < lower_bound) | (valid_vals > upper_bound)]
                outliers_count = int(len(outliers))
                outlier_summary[col] = {
                    "count": outliers_count,
                    "lower_bound": round(lower_bound, 2),
                    "upper_bound": round(upper_bound, 2),
                    "sample_outliers": [round(float(x), 2) for x in outliers.head(5).tolist()]
                }
        elif pd.api.types.is_datetime64_any_dtype(series):
            detected_type = "datetime"
            datetime_cols.append(col)
        else:
            # Try to test if convertible to datetime or numeric
            try:
                # Test numeric conversion
                converted = pd.to_numeric(series.dropna(), errors="coerce")
                if converted.notnull().sum() > 0.8 * len(converted):
                    detected_type = "numeric"
                    is_numeric = True
                    numeric_cols.append(col)
            except Exception:
                pass
            
            if not is_numeric:
                if unique_count <= max(15, total_rows * 0.1):
                    detected_type = "categorical"
                    categorical_cols.append(col)
                else:
                    detected_type = "text"

        col_stat = {
            "name": col,
            "detected_type": detected_type,
            "raw_dtype": dtype_str,
            "missing_count": missing_count,
            "missing_pct": missing_pct,
            "unique_count": unique_count,
            "outliers_count": outliers_count,
            "sample_values": series.dropna().head(3).astype(str).tolist()
        }

        # Numeric statistics
        if is_numeric:
            cleaned_num = pd.to_numeric(series, errors="coerce").dropna()
            if len(cleaned_num) > 0:
                col_stat.update({
                    "min": round(float(cleaned_num.min()), 2),
                    "max": round(float(cleaned_num.max()), 2),
                    "mean": round(float(cleaned_num.mean()), 2),
                    "median": round(float(cleaned_num.median()), 2),
                    "std": round(float(cleaned_num.std()), 2) if len(cleaned_num) > 1 else 0.0,
                    "skewness": round(float(cleaned_num.skew()), 2) if len(cleaned_num) > 2 else 0.0
                })
        columns_meta.append(col_stat)

    # Correlation Matrix
    correlations = {}
    if len(numeric_cols) >= 2:
        try:
            num_df = df[numeric_cols].apply(pd.to_numeric, errors="coerce")
            corr_matrix = num_df.corr().round(3)
            # Flatten to pairwise
            corr_pairs = []
            cols_list = list(corr_matrix.columns)
            for i in range(len(cols_list)):
                for j in range(i + 1, len(cols_list)):
                    c1, c2 = cols_list[i], cols_list[j]
                    val = corr_matrix.loc[c1, c2]
                    if not pd.isna(val):
                        corr_pairs.append({
                            "col1": c1,
                            "col2": c2,
                            "correlation": float(val),
                            "relationship": "Strong Positive" if val > 0.7 else "Moderate Positive" if val > 0.3 else "Strong Negative" if val < -0.7 else "Moderate Negative" if val < -0.3 else "Weak / Independent"
                        })
            corr_pairs.sort(key=lambda x: abs(x["correlation"]), reverse=True)
            correlations = {
                "top_pairs": corr_pairs[:8],
                "matrix": corr_matrix.replace({np.nan: None}).to_dict()
            }
        except Exception:
            pass

    # Data Quality Health Score
    missing_cells = sum(c["missing_count"] for c in columns_meta)
    total_cells = max(1, total_rows * total_cols)
    cell_completeness_pct = max(0, 100 - (missing_cells / total_cells * 100))
    dedup_health_pct = max(0, 100 - (duplicate_rows_count / max(1, total_rows) * 100))
    total_outliers = sum(c["outliers_count"] for c in columns_meta)
    outlier_health_pct = max(0, 100 - (total_outliers / max(1, total_rows) * 10))
    overall_quality_score = round(0.5 * cell_completeness_pct + 0.3 * dedup_health_pct + 0.2 * outlier_health_pct, 1)

    # Automated Insights
    insights = []
    insights.append(f"Dataset contains {total_rows:,} records across {total_cols} dimensions with an overall Data Health Score of {overall_quality_score}/100.")
    if duplicate_rows_count > 0:
        insights.append(f"Identified {duplicate_rows_count} duplicate row(s) ({(duplicate_rows_count/total_rows*100):.1f}% of dataset) eligible for automated deduplication.")
    else:
        insights.append("Zero duplicate rows detected; high record uniqueness integrity.")

    if missing_cells > 0:
        worst_col = max(columns_meta, key=lambda c: c["missing_pct"])
        insights.append(f"Missing data detected: Highest missingness in '{worst_col['name']}' ({worst_col['missing_pct']}% null). Imputation is recommended.")
    else:
        insights.append("100% data completeness with zero missing null values.")

    if correlations.get("top_pairs"):
        top_c = correlations["top_pairs"][0]
        insights.append(f"Key Relationship Discovered: '{top_c['col1']}' & '{top_c['col2']}' exhibit {top_c['relationship'].lower()} correlation (r = {top_c['correlation']:+.2f}).")

    # Suggested Visualizations
    suggested_charts = []
    # 1. Bar Chart: Categorical vs Numeric
    if categorical_cols and numeric_cols:
        cat_c = categorical_cols[0]
        num_c = numeric_cols[0]
        suggested_charts.append({
            "title": f"{num_c} by {cat_c}",
            "chart_type": "bar",
            "x_axis": cat_c,
            "y_axis": num_c,
            "aggregation": "sum",
            "description": f"Compares aggregate {num_c} across {cat_c} segments."
        })
    # 2. Line Chart: if temporal/date or index
    if datetime_cols and numeric_cols:
        suggested_charts.append({
            "title": f"{numeric_cols[0]} Timeline",
            "chart_type": "line",
            "x_axis": datetime_cols[0],
            "y_axis": numeric_cols[0],
            "aggregation": "avg",
            "description": f"Tracks trajectory of {numeric_cols[0]} over time."
        })
    elif len(numeric_cols) >= 2:
        suggested_charts.append({
            "title": f"{numeric_cols[0]} vs {numeric_cols[1]} Scatter Analysis",
            "chart_type": "scatter",
            "x_axis": numeric_cols[0],
            "y_axis": numeric_cols[1],
            "aggregation": "none",
            "description": f"Scatter plot showing correlation dispersion."
        })
    # 3. Donut / Pie Chart: Categorical share
    if categorical_cols:
        cat_c = categorical_cols[0]
        suggested_charts.append({
            "title": f"Distribution by {cat_c}",
            "chart_type": "donut",
            "x_axis": cat_c,
            "y_axis": numeric_cols[0] if numeric_cols else None,
            "aggregation": "count" if not numeric_cols else "sum",
            "description": f"Proportional share of records across {cat_c}."
        })
    # 4. Histogram / Area:
    if len(numeric_cols) > 0:
        suggested_charts.append({
            "title": f"{numeric_cols[0]} Trend & Volume",
            "chart_type": "area",
            "x_axis": categorical_cols[0] if categorical_cols else df.columns[0],
            "y_axis": numeric_cols[0],
            "aggregation": "sum",
            "description": f"Area distribution of {numeric_cols[0]}."
        })

    return {
        "dimensions": {"rows": total_rows, "columns": total_cols},
        "duplicate_rows_count": duplicate_rows_count,
        "missing_cells_total": missing_cells,
        "completeness_pct": cell_completeness_pct,
        "quality_score": overall_quality_score,
        "columns": columns_meta,
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols,
        "datetime_columns": datetime_cols,
        "outliers_summary": outlier_summary,
        "correlations": correlations,
        "insights": insights,
        "suggested_charts": suggested_charts
    }

def clean_dataset(df: pd.DataFrame, drop_duplicates: bool = True, fill_missing: str = "median", remove_outliers_cols: List[str] = None) -> pd.DataFrame:
    """Applies automated cleaning operations."""
    cleaned_df = df.copy()

    if drop_duplicates:
        cleaned_df = cleaned_df.drop_duplicates()

    if fill_missing == "drop":
        cleaned_df = cleaned_df.dropna()
    elif fill_missing in ["mean", "median"]:
        for col in cleaned_df.columns:
            if pd.api.types.is_numeric_dtype(cleaned_df[col]) and not pd.api.types.is_bool_dtype(cleaned_df[col]):
                if fill_missing == "mean":
                    val = cleaned_df[col].mean()
                else:
                    val = cleaned_df[col].median()
                cleaned_df[col] = cleaned_df[col].fillna(val)
            else:
                # Mode for categorical or boolean
                mode_val = cleaned_df[col].mode()
                if not mode_val.empty:
                    cleaned_df[col] = cleaned_df[col].fillna(mode_val[0])

    if remove_outliers_cols:
        for col in remove_outliers_cols:
            if col in cleaned_df.columns and pd.api.types.is_numeric_dtype(cleaned_df[col]) and not pd.api.types.is_bool_dtype(cleaned_df[col]):
                q1 = cleaned_df[col].quantile(0.25)
                q3 = cleaned_df[col].quantile(0.75)
                iqr = q3 - q1
                lb = q1 - 1.5 * iqr
                ub = q3 + 1.5 * iqr
                cleaned_df = cleaned_df[(cleaned_df[col] >= lb) & (cleaned_df[col] <= ub)]

    return cleaned_df

def generate_chart_data(df: pd.DataFrame, chart_type: str, x_axis: str, y_axis: Optional[str] = None, aggregation: str = "sum", filter_col: Optional[str] = None, filter_val: Optional[str] = None) -> List[Dict[str, Any]]:
    """Generates aggregated data array ready for Recharts."""
    if x_axis not in df.columns:
        return []
    
    work_df = df.copy()
    if filter_col and filter_col in work_df.columns and filter_val is not None:
        work_df = work_df[work_df[filter_col].astype(str) == str(filter_val)]

    if chart_type in ["scatter"]:
        if y_axis and y_axis in work_df.columns:
            sub = work_df[[x_axis, y_axis]].dropna().head(150)
            return [{"x": float(row[x_axis]), "y": float(row[y_axis])} for _, row in sub.iterrows() if pd.to_numeric(row[x_axis], errors="coerce") is not None and pd.to_numeric(row[y_axis], errors="coerce") is not None]
        return []

    if not y_axis or y_axis not in work_df.columns or aggregation == "count":
        # Group by x_axis and count
        counts = work_df[x_axis].value_counts().head(15)
        return [{"name": str(k), "value": int(v)} for k, v in counts.items()]

    # Numeric aggregation
    work_df[y_axis] = pd.to_numeric(work_df[y_axis], errors="coerce")
    grouped = work_df.groupby(x_axis)[y_axis]

    if aggregation == "avg" or aggregation == "mean":
        agg_res = grouped.mean()
    elif aggregation == "min":
        agg_res = grouped.min()
    elif aggregation == "max":
        agg_res = grouped.max()
    else:
        agg_res = grouped.sum()

    agg_res = agg_res.dropna().sort_values(ascending=False).head(15)
    return [{"name": str(k), "value": round(float(v), 2)} for k, v in agg_res.items()]

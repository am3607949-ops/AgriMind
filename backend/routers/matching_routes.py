import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
from auth import get_current_user
from services.matching_engine import calculate_match_score

router = APIRouter(prefix="/api/matching", tags=["Smart Matching Engine"])

@router.get("/matrix")
def get_global_matching_matrix(limit: int = 20, db: Session = Depends(get_db)):
    """Returns top ranked matches across the ecosystem for discovery."""
    matches = db.query(models.Match).order_by(models.Match.overall_score.desc()).limit(limit).all()
    out = []
    for m in matches:
        out.append({
            "match_id": m.id,
            "overall_score": m.overall_score,
            "crop_name": m.listing.crop.name if m.listing and m.listing.crop else "Agricultural Crop",
            "scores": {
                "crop": m.crop_score,
                "quantity": m.quantity_score,
                "quality": m.quality_score,
                "price": m.price_score,
                "distance": m.distance_score,
                "date": m.date_score,
                "distance_km": m.distance_km
            },
            "reasons": json.loads(m.reasons_json or "[]"),
            "farmer": {
                "id": m.listing.farmer.id if m.listing else None,
                "farm_name": m.listing.farmer.farm_name if m.listing and m.listing.farmer else "Farm",
                "offered_price": m.listing.price_per_ton if m.listing else 0,
                "offered_quantity": m.listing.quantity_tons if m.listing else 0,
                "quality_grade": m.listing.quality_grade if m.listing else "Grade A",
                "location": m.listing.location if m.listing else ""
            },
            "factory": {
                "id": m.request.factory.id if m.request else None,
                "company_name": m.request.factory.company_name if m.request and m.request.factory else "Factory",
                "target_budget": m.request.max_budget_per_ton if m.request else 0,
                "required_quantity": m.request.required_quantity_tons if m.request else 0,
                "min_quality": m.request.min_quality_grade if m.request else "Grade A",
                "location": m.request.delivery_location if m.request else ""
            },
            "status": m.status,
            "created_at": m.created_at
        })
    return out

@router.post("/recalculate")
def recalculate_all_matches(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Refreshes matching scores across all active listings and requests."""
    active_listings = db.query(models.CropListing).filter(models.CropListing.status == "active").all()
    open_requests = db.query(models.FactoryRequest).filter(models.FactoryRequest.status == "open").all()

    created_or_updated = 0
    for req in open_requests:
        for listing in active_listings:
            if req.crop_id == listing.crop_id:
                res = calculate_match_score(listing, req)
                existing = db.query(models.Match).filter(
                    models.Match.listing_id == listing.id,
                    models.Match.request_id == req.id
                ).first()

                if existing:
                    existing.overall_score = res["overall_score"]
                    existing.quantity_score = res["quantity_score"]
                    existing.quality_score = res["quality_score"]
                    existing.price_score = res["price_score"]
                    existing.distance_score = res["distance_score"]
                    existing.date_score = res["date_score"]
                    existing.distance_km = res["distance_km"]
                    existing.reasons_json = json.dumps(res["reasons"])
                    created_or_updated += 1
                elif res["overall_score"] >= 45.0:
                    m = models.Match(
                        listing_id=listing.id,
                        request_id=req.id,
                        overall_score=res["overall_score"],
                        crop_score=res["crop_score"],
                        quantity_score=res["quantity_score"],
                        quality_score=res["quality_score"],
                        price_score=res["price_score"],
                        distance_score=res["distance_score"],
                        date_score=res["date_score"],
                        distance_km=res["distance_km"],
                        reasons_json=json.dumps(res["reasons"]),
                        status="proposed"
                    )
                    db.add(m)
                    created_or_updated += 1

    db.commit()
    return {"status": "success", "processed_pairs": created_or_updated}

@router.put("/{match_id}/status")
def update_match_status(match_id: int, status_update: dict, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    m = db.query(models.Match).filter(models.Match.id == match_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Match record not found")
    new_status = status_update.get("status", "viewed")
    m.status = new_status
    db.commit()
    return {"status": "success", "match_id": match_id, "new_status": new_status}

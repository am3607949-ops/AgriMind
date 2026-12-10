import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
import schemas
from auth import get_current_user
from services.matching_engine import calculate_match_score

router = APIRouter(prefix="/api/factory", tags=["Factory Dashboard"])

@router.get("/dashboard-stats")
def get_factory_dashboard_stats(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    factory = user.factory_profile
    if not factory:
        return {
            "total_requests": 0,
            "active_demand_tons": 0.0,
            "matched_suppliers": 0,
            "active_orders": 0,
            "total_spend": 0.0,
            "rating": 4.9
        }

    requests = db.query(models.FactoryRequest).filter(models.FactoryRequest.factory_id == factory.id).all()
    active_demand = sum(r.required_quantity_tons for r in requests if r.status == "open")

    orders = db.query(models.Order).filter(models.Order.factory_id == factory.id).all()
    completed_orders = [o for o in orders if o.delivery_status in ["delivered", "inspected", "completed"]]
    total_spend = sum(o.total_amount for o in orders)

    req_ids = [r.id for r in requests]
    matched_suppliers = db.query(models.Match).filter(models.Match.request_id.in_(req_ids)).count() if req_ids else 0

    return {
        "company_name": factory.company_name,
        "region": factory.region,
        "industry_type": factory.industry_type,
        "total_requests": len(requests),
        "active_demand_tons": round(active_demand, 1),
        "matched_suppliers": matched_suppliers,
        "active_orders": len(orders) - len(completed_orders),
        "completed_orders": len(completed_orders),
        "total_spend_usd": round(total_spend, 2),
        "rating": factory.rating
    }

@router.get("/requests")
def get_factory_requests(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    factory = user.factory_profile
    if not factory:
        return []

    reqs = db.query(models.FactoryRequest).filter(models.FactoryRequest.factory_id == factory.id).order_by(models.FactoryRequest.created_at.desc()).all()
    res = []
    for r in reqs:
        # Match count for this request
        match_count = db.query(models.Match).filter(models.Match.request_id == r.id).count()
        res.append({
            "id": r.id,
            "title": r.title,
            "crop_id": r.crop_id,
            "crop_name": r.crop.name if r.crop else "Crop",
            "required_quantity_tons": r.required_quantity_tons,
            "max_budget_per_ton": r.max_budget_per_ton,
            "min_quality_grade": r.min_quality_grade,
            "delivery_deadline": r.delivery_deadline,
            "delivery_location": r.delivery_location,
            "status": r.status,
            "notes": r.notes,
            "matches_count": match_count,
            "created_at": r.created_at
        })
    return res

@router.post("/requests")
def create_factory_request(req: schemas.FactoryRequestCreate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    factory = user.factory_profile
    if not factory:
        factory = models.FactoryProfile(user_id=user.id, company_name=f"{user.full_name} Processing Co.")
        db.add(factory)
        db.commit()
        db.refresh(factory)

    crop = db.query(models.Crop).filter(models.Crop.id == req.crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop type not found")

    freq = models.FactoryRequest(
        factory_id=factory.id,
        crop_id=req.crop_id,
        title=req.title,
        required_quantity_tons=req.required_quantity_tons,
        max_budget_per_ton=req.max_budget_per_ton,
        min_quality_grade=req.min_quality_grade,
        delivery_deadline=req.delivery_deadline,
        delivery_location=req.delivery_location,
        latitude=req.latitude or factory.latitude,
        longitude=req.longitude or factory.longitude,
        status="open",
        notes=req.notes
    )
    db.add(freq)
    db.commit()
    db.refresh(freq)

    # Immediately run smart matching against all active listings of this crop!
    active_listings = db.query(models.CropListing).filter(
        models.CropListing.crop_id == freq.crop_id,
        models.CropListing.status == "active"
    ).all()

    for listing in active_listings:
        match_eval = calculate_match_score(listing, freq)
        if match_eval["overall_score"] >= 45.0:
            m = models.Match(
                listing_id=listing.id,
                request_id=freq.id,
                overall_score=match_eval["overall_score"],
                crop_score=match_eval["crop_score"],
                quantity_score=match_eval["quantity_score"],
                quality_score=match_eval["quality_score"],
                price_score=match_eval["price_score"],
                distance_score=match_eval["distance_score"],
                date_score=match_eval["date_score"],
                distance_km=match_eval["distance_km"],
                reasons_json=json.dumps(match_eval["reasons"]),
                status="proposed"
            )
            db.add(m)
    db.commit()

    return {"status": "success", "message": "Purchase request published and AI suppliers matched", "request_id": freq.id}

@router.get("/requests/{request_id}/matches")
def get_matches_for_request(request_id: int, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    matches = db.query(models.Match).filter(models.Match.request_id == request_id).order_by(models.Match.overall_score.desc()).all()
    results = []
    for m in matches:
        listing = m.listing
        farmer = listing.farmer
        results.append({
            "match_id": m.id,
            "overall_score": m.overall_score,
            "breakdown": {
                "price": m.price_score,
                "quantity": m.quantity_score,
                "quality": m.quality_score,
                "distance": m.distance_score,
                "date": m.date_score,
                "distance_km": m.distance_km
            },
            "reasons": json.loads(m.reasons_json or "[]"),
            "status": m.status,
            "listing_id": listing.id,
            "listing_title": listing.title,
            "crop_name": listing.crop.name,
            "available_quantity_tons": listing.quantity_tons,
            "price_per_ton": listing.price_per_ton,
            "quality_grade": listing.quality_grade,
            "farmer_id": farmer.id,
            "farmer_name": farmer.farm_name,
            "farmer_user_name": farmer.user.full_name if farmer.user else "",
            "farmer_rating": farmer.rating,
            "farmer_region": farmer.region,
            "image_url": listing.image_url,
            "created_at": m.created_at
        })
    return results

@router.get("/browse-suppliers")
def browse_suppliers(crop_id: Optional[int] = None, region: Optional[str] = None, min_quality: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.CropListing).filter(models.CropListing.status == "active")
    if crop_id:
        query = query.filter(models.CropListing.crop_id == crop_id)
    if region:
        query = query.filter(models.CropListing.location.ilike(f"%{region}%"))
    if min_quality:
        query = query.filter(models.CropListing.quality_grade == min_quality)

    listings = query.order_by(models.CropListing.created_at.desc()).limit(30).all()
    results = []
    for l in listings:
        results.append({
            "id": l.id,
            "title": l.title,
            "crop_name": l.crop.name if l.crop else "Crop",
            "quantity_tons": l.quantity_tons,
            "price_per_ton": l.price_per_ton,
            "quality_grade": l.quality_grade,
            "location": l.location,
            "farmer_name": l.farmer.farm_name if l.farmer else "Farmer",
            "farmer_rating": l.farmer.rating if l.farmer else 4.8,
            "image_url": l.image_url,
            "available_date": l.available_date
        })
    return results

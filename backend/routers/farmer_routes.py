import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
import schemas
from auth import get_current_user, require_role
from services.matching_engine import calculate_match_score

router = APIRouter(prefix="/api/farmer", tags=["Farmer Dashboard"])

@router.get("/dashboard-stats")
def get_farmer_dashboard_stats(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    if not farmer:
        # Default stats if profile not set yet
        return {
            "total_listings": 0,
            "active_volume_tons": 0.0,
            "active_offers": 0,
            "completed_orders": 0,
            "total_revenue": 0.0,
            "rating": 4.8
        }

    listings = db.query(models.CropListing).filter(models.CropListing.farmer_id == farmer.id).all()
    active_volume = sum(l.quantity_tons for l in listings if l.status == "active")
    
    orders = db.query(models.Order).filter(models.Order.farmer_id == farmer.id).all()
    completed_orders = [o for o in orders if o.delivery_status in ["delivered", "inspected", "completed"]]
    total_rev = sum(o.total_amount for o in completed_orders)

    # Count potential matches
    listing_ids = [l.id for l in listings]
    potential_matches = db.query(models.Match).filter(models.Match.listing_id.in_(listing_ids)).count() if listing_ids else 0

    return {
        "farm_name": farmer.farm_name,
        "region": farmer.region,
        "total_listings": len(listings),
        "active_volume_tons": round(active_volume, 1),
        "potential_factory_matches": potential_matches,
        "completed_orders": len(completed_orders),
        "active_orders": len(orders) - len(completed_orders),
        "total_revenue": round(total_rev, 2),
        "rating": farmer.rating,
        "certifications": farmer.certifications
    }

@router.get("/listings")
def get_farmer_listings(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    if not farmer:
        return []
    
    listings = db.query(models.CropListing).filter(models.CropListing.farmer_id == farmer.id).order_by(models.CropListing.created_at.desc()).all()
    res = []
    for l in listings:
        res.append({
            "id": l.id,
            "title": l.title,
            "crop_id": l.crop_id,
            "crop_name": l.crop.name if l.crop else "Crop",
            "crop_category": l.crop.category if l.crop else "General",
            "variety": l.variety,
            "quantity_tons": l.quantity_tons,
            "min_order_tons": l.min_order_tons,
            "price_per_ton": l.price_per_ton,
            "quality_grade": l.quality_grade,
            "harvest_date": l.harvest_date,
            "available_date": l.available_date,
            "location": l.location,
            "latitude": l.latitude,
            "longitude": l.longitude,
            "status": l.status,
            "image_url": l.image_url,
            "notes": l.notes,
            "created_at": l.created_at
        })
    return res

@router.post("/listings")
def create_crop_listing(req: schemas.CropListingCreate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    if not farmer:
        # Auto-create farmer profile if needed
        farmer = models.FarmerProfile(user_id=user.id, farm_name=f"{user.full_name}'s Farm")
        db.add(farmer)
        db.commit()
        db.refresh(farmer)

    crop = db.query(models.Crop).filter(models.Crop.id == req.crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop type not found")

    listing = models.CropListing(
        farmer_id=farmer.id,
        crop_id=req.crop_id,
        title=req.title,
        variety=req.variety,
        quantity_tons=req.quantity_tons,
        min_order_tons=req.min_order_tons,
        price_per_ton=req.price_per_ton,
        quality_grade=req.quality_grade,
        harvest_date=req.harvest_date,
        available_date=req.available_date,
        location=req.location,
        latitude=req.latitude or farmer.latitude,
        longitude=req.longitude or farmer.longitude,
        status="active",
        image_url=req.image_url or "https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80",
        notes=req.notes
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)

    # Automatically scan for existing open FactoryRequests and compute AI matches!
    open_requests = db.query(models.FactoryRequest).filter(
        models.FactoryRequest.crop_id == listing.crop_id,
        models.FactoryRequest.status == "open"
    ).all()

    for freq in open_requests:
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

    return {"status": "success", "message": "Crop listing published successfully with automated AI matching", "listing_id": listing.id}

@router.put("/listings/{listing_id}")
def update_crop_listing(listing_id: int, req: schemas.CropListingUpdate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    listing = db.query(models.CropListing).filter(models.CropListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if user.role != "admin" and (not farmer or listing.farmer_id != farmer.id):
        raise HTTPException(status_code=403, detail="Unauthorized")

    if req.title is not None:
        listing.title = req.title
    if req.quantity_tons is not None:
        listing.quantity_tons = req.quantity_tons
    if req.price_per_ton is not None:
        listing.price_per_ton = req.price_per_ton
    if req.quality_grade is not None:
        listing.quality_grade = req.quality_grade
    if req.status is not None:
        listing.status = req.status
    if req.notes is not None:
        listing.notes = req.notes

    db.commit()
    return {"status": "success", "message": "Listing updated successfully"}

@router.delete("/listings/{listing_id}")
def delete_crop_listing(listing_id: int, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    listing = db.query(models.CropListing).filter(models.CropListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if user.role != "admin" and (not farmer or listing.farmer_id != farmer.id):
        raise HTTPException(status_code=403, detail="Unauthorized")

    db.delete(listing)
    db.commit()
    return {"status": "success", "message": "Listing deleted successfully"}

@router.get("/matching-requests")
def get_farmer_matching_factory_requests(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = user.farmer_profile
    if not farmer:
        return []

    listings = db.query(models.CropListing).filter(models.CropListing.farmer_id == farmer.id).all()
    listing_ids = [l.id for l in listings]
    if not listing_ids:
        return []

    matches = db.query(models.Match).filter(models.Match.listing_id.in_(listing_ids)).order_by(models.Match.overall_score.desc()).all()
    
    results = []
    for m in matches:
        req = m.request
        factory_prof = req.factory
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
            "listing_id": m.listing_id,
            "listing_title": m.listing.title,
            "request_id": req.id,
            "request_title": req.title,
            "crop_name": req.crop.name,
            "required_quantity_tons": req.required_quantity_tons,
            "max_budget_per_ton": req.max_budget_per_ton,
            "factory_name": factory_prof.company_name if factory_prof else "Procurement Partner",
            "factory_region": factory_prof.region if factory_prof else "Industrial Area",
            "delivery_deadline": req.delivery_deadline,
            "created_at": m.created_at
        })
    return results

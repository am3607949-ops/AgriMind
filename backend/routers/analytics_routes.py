from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
import models

router = APIRouter(prefix="/api/analytics", tags=["Global Analytics"])

@router.get("/dashboard")
def get_main_analytics(
    crop_filter: Optional[str] = Query(None),
    region_filter: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    total_farmers = db.query(models.FarmerProfile).count()
    total_factories = db.query(models.FactoryProfile).count()
    total_listings = db.query(models.CropListing).count()
    total_requests = db.query(models.FactoryRequest).count()
    total_matches = db.query(models.Match).filter(models.Match.overall_score >= 70.0).count()
    
    orders = db.query(models.Order).all()
    total_transactions_amt = sum(o.total_amount for o in orders)
    total_volume_tons = sum(o.agreed_quantity_tons for o in orders)

    # Supply vs Demand by Crop
    crops = db.query(models.Crop).all()
    supply_demand_data = []
    for c in crops:
        if crop_filter and crop_filter.lower() not in c.name.lower():
            continue
        c_listings = db.query(models.CropListing).filter(models.CropListing.crop_id == c.id).all()
        c_requests = db.query(models.FactoryRequest).filter(models.FactoryRequest.crop_id == c.id).all()
        
        supply_qty = sum(l.quantity_tons for l in c_listings)
        demand_qty = sum(r.required_quantity_tons for r in c_requests)

        supply_demand_data.append({
            "crop": c.name,
            "crop_ar": c.name_ar,
            "supply_tons": round(supply_qty, 1),
            "demand_tons": round(demand_qty, 1),
            "avg_price": round(c.avg_market_price, 2),
            "deficit_surplus": round(supply_qty - demand_qty, 1)
        })

    # Regional Distribution
    farmers = db.query(models.FarmerProfile).all()
    regions_map = {}
    for f in farmers:
        reg = f.region.split(",")[0].strip()
        regions_map[reg] = regions_map.get(reg, 0) + 1

    regional_distribution = [{"region": k, "active_farms": v} for k, v in regions_map.items()]

    # Monthly Transaction Trend
    monthly_trends = [
        {"month": "May 2026", "volume_tons": 2400, "gmv_usd": 850000},
        {"month": "Jun 2026", "volume_tons": 3100, "gmv_usd": 1120000},
        {"month": "Jul 2026", "volume_tons": 4500, "gmv_usd": 1580000},
        {"month": "Aug 2026", "volume_tons": 5200, "gmv_usd": 1890000},
        {"month": "Sep 2026", "volume_tons": 4800, "gmv_usd": 1740000},
        {"month": "Oct 2026", "volume_tons": 6100, "gmv_usd": 2210000},
    ]

    return {
        "kpis": {
            "total_farmers": total_farmers,
            "total_factories": total_factories,
            "total_crop_listings": total_listings,
            "total_purchase_requests": total_requests,
            "successful_matches": total_matches,
            "total_transactions_count": len(orders),
            "total_gmv_usd": round(total_transactions_amt, 2),
            "total_volume_tons": round(total_volume_tons, 1)
        },
        "supply_vs_demand": supply_demand_data,
        "regional_distribution": regional_distribution,
        "monthly_trends": monthly_trends
    }

@router.get("/crops")
def get_available_crops(db: Session = Depends(get_db)):
    crops = db.query(models.Crop).all()
    return [{"id": c.id, "name": c.name, "name_ar": c.name_ar, "category": c.category, "avg_market_price": c.avg_market_price} for c in crops]

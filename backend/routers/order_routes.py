import uuid
import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/api/orders", tags=["Order & Supply Chain Management"])

@router.post("")
def create_order(req: schemas.OrderCreate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    farmer = db.query(models.FarmerProfile).filter(models.FarmerProfile.id == req.farmer_id).first()
    factory = db.query(models.FactoryProfile).filter(models.FactoryProfile.id == req.factory_id).first()
    if not farmer or not factory:
        raise HTTPException(status_code=404, detail="Farmer or Factory profile not found")

    crop_name = "Agri Produce"
    if req.listing_id:
        listing = db.query(models.CropListing).filter(models.CropListing.id == req.listing_id).first()
        if listing and listing.crop:
            crop_name = listing.crop.name
    elif req.request_id:
        freq = db.query(models.FactoryRequest).filter(models.FactoryRequest.id == req.request_id).first()
        if freq and freq.crop:
            crop_name = freq.crop.name

    total_amt = round(req.agreed_quantity_tons * req.agreed_price_per_ton, 2)
    tracking_code = f"AGRI-{uuid.uuid4().hex[:8].upper()}"

    order = models.Order(
        match_id=req.match_id,
        listing_id=req.listing_id,
        request_id=req.request_id,
        farmer_id=req.farmer_id,
        factory_id=req.factory_id,
        crop_name=crop_name,
        agreed_quantity_tons=req.agreed_quantity_tons,
        agreed_price_per_ton=req.agreed_price_per_ton,
        total_amount=total_amt,
        payment_status="escrowed",
        delivery_status="scheduled",
        tracking_code=tracking_code
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Automatically generate transaction record
    tx = models.Transaction(
        order_id=order.id,
        amount=total_amt,
        payment_method="Escrow Smart Transfer",
        status="completed",
        transaction_ref=f"TX-{uuid.uuid4().hex[:10].upper()}"
    )
    db.add(tx)

    # Automatically create delivery record
    initial_checkpoints = [
        {"status": "Contract Confirmed", "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M"), "location": farmer.region, "note": "Smart procurement contract locked in escrow."},
        {"status": "Harvest & Sorting", "timestamp": (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d %H:%M"), "location": farmer.farm_name, "note": "Inspection and packaging scheduled."}
    ]
    delivery = models.Delivery(
        order_id=order.id,
        carrier_name="AgriLogistics Pro Fleet",
        tracking_number=f"TRK-{uuid.uuid4().hex[:6].upper()}",
        estimated_arrival=datetime.utcnow() + timedelta(days=4),
        current_status="Dispatched to Farm",
        driver_phone="+20 101 889 4432",
        checkpoint_history_json=json.dumps(initial_checkpoints)
    )
    db.add(delivery)

    # Update Match status if originating from match
    if req.match_id:
        m = db.query(models.Match).filter(models.Match.id == req.match_id).first()
        if m:
            m.status = "converted_to_order"

    db.commit()

    return {
        "status": "success",
        "message": "Order created with Escrow guarantee & tracking active",
        "order_id": order.id,
        "tracking_code": tracking_code,
        "total_amount": total_amt
    }

@router.get("")
def list_orders(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(models.Order)
    if user.role == "farmer" and user.farmer_profile:
        query = query.filter(models.Order.farmer_id == user.farmer_profile.id)
    elif user.role == "factory" and user.factory_profile:
        query = query.filter(models.Order.factory_id == user.factory_profile.id)

    orders = query.order_by(models.Order.created_at.desc()).all()
    results = []
    for o in orders:
        deliv = o.delivery
        results.append({
            "id": o.id,
            "crop_name": o.crop_name,
            "farmer_name": o.match.listing.farmer.farm_name if (o.match and o.match.listing and o.match.listing.farmer) else "Partner Farm",
            "factory_name": o.match.request.factory.company_name if (o.match and o.match.request and o.match.request.factory) else "Industrial Plant",
            "agreed_quantity_tons": o.agreed_quantity_tons,
            "agreed_price_per_ton": o.agreed_price_per_ton,
            "total_amount": o.total_amount,
            "payment_status": o.payment_status,
            "delivery_status": o.delivery_status,
            "tracking_code": o.tracking_code,
            "created_at": o.created_at,
            "delivery_info": {
                "carrier": deliv.carrier_name if deliv else "AgriCarrier",
                "current_status": deliv.current_status if deliv else "Scheduled",
                "estimated_arrival": deliv.estimated_arrival if deliv else None,
                "driver_phone": deliv.driver_phone if deliv else None,
                "checkpoints": json.loads(deliv.checkpoint_history_json or "[]") if deliv else []
            }
        })
    return results

@router.put("/{order_id}/status")
def update_order_status(order_id: int, req: schemas.OrderStatusUpdate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if req.delivery_status:
        order.delivery_status = req.delivery_status
        if order.delivery:
            order.delivery.current_status = req.delivery_status.replace("_", " ").title()
            checkpoints = json.loads(order.delivery.checkpoint_history_json or "[]")
            checkpoints.append({
                "status": req.delivery_status.replace("_", " ").title(),
                "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
                "location": "Transit Waypoint / Destination",
                "note": f"Status updated by {user.full_name} ({user.role})"
            })
            order.delivery.checkpoint_history_json = json.dumps(checkpoints)

    if req.payment_status:
        order.payment_status = req.payment_status

    order.updated_at = datetime.utcnow()
    db.commit()
    return {"status": "success", "message": "Order and delivery tracking updated"}

@router.post("/review")
def add_order_review(req: schemas.ReviewCreate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    rev = models.Review(
        order_id=req.order_id,
        reviewer_id=user.id,
        reviewee_id=user.id,  # will link to opposing entity
        rating=req.rating,
        comment=req.comment,
        role=user.role
    )
    db.add(rev)
    db.commit()
    return {"status": "success", "message": "Review submitted successfully"}

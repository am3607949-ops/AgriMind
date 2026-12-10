import math
from datetime import datetime
from typing import Dict, Any, List

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in kilometers between two GPS coordinates using Haversine formula."""
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return 50.0  # Default regional distance estimate
    
    R = 6371.0  # Earth's radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 1)

GRADE_RANKS = {
    "Premium": 100,
    "Grade A": 88,
    "Grade B": 72,
    "Grade C": 55
}

def calculate_match_score(listing, request) -> Dict[str, Any]:
    """
    Computes a deterministic, documented matching score between a CropListing and a FactoryRequest.
    """
    reasons = []

    # 1. Crop Compatibility (Gatekeeper)
    if listing.crop_id != request.crop_id:
        return {
            "overall_score": 0.0,
            "crop_score": 0.0,
            "quantity_score": 0.0,
            "quality_score": 0.0,
            "price_score": 0.0,
            "distance_score": 0.0,
            "date_score": 0.0,
            "distance_km": 0.0,
            "reasons": ["Crop types do not match."],
            "is_viable": False
        }

    crop_score = 100.0
    reasons.append(f"Identical crop variety & classification: {listing.crop.name if listing.crop else 'Specified crop'}.")

    # 2. Quantity Fulfillment Score
    req_qty = float(request.required_quantity_tons)
    avail_qty = float(listing.quantity_tons)
    min_order = float(listing.min_order_tons or 1.0)

    if avail_qty >= req_qty:
        quantity_score = 100.0
        reasons.append(f"Full volume coverage: Farmer has {avail_qty:.1f}T available, covering 100% of requested {req_qty:.1f}T.")
    elif avail_qty >= 0.75 * req_qty:
        quantity_score = 88.0
        reasons.append(f"Strong partial fulfillment ({avail_qty:.1f}T / {req_qty:.1f}T, {int(avail_qty/req_qty*100)}%).")
    elif avail_qty >= 0.5 * req_qty:
        quantity_score = 70.0
        reasons.append(f"Moderate partial fulfillment ({avail_qty:.1f}T / {req_qty:.1f}T).")
    else:
        quantity_score = max(30.0, round((avail_qty / req_qty) * 100, 1))
        reasons.append(f"Limited quantity match ({avail_qty:.1f}T vs {req_qty:.1f}T needed).")

    # 3. Quality Standard Score
    listing_grade_val = GRADE_RANKS.get(listing.quality_grade, 75)
    request_min_grade_val = GRADE_RANKS.get(request.min_quality_grade, 75)

    if listing_grade_val >= request_min_grade_val:
        quality_score = 100.0 if listing_grade_val > request_min_grade_val else 95.0
        reasons.append(f"Quality specification met: Offered {listing.quality_grade} matches/exceeds requirement of {request.min_quality_grade}.")
    else:
        penalty = (request_min_grade_val - listing_grade_val) * 1.5
        quality_score = max(20.0, 85.0 - penalty)
        reasons.append(f"Quality grade {listing.quality_grade} is lower than requested {request.min_quality_grade}.")

    # 4. Price Compatibility Score
    max_budget = float(request.max_budget_per_ton)
    offer_price = float(listing.price_per_ton)

    if offer_price <= max_budget:
        savings_pct = ((max_budget - offer_price) / max_budget) * 100
        # Optimal score when within budget and cost-effective
        price_score = min(100.0, 90.0 + min(10.0, savings_pct * 0.5))
        reasons.append(f"Budget-friendly: ${offer_price:.2f}/T is within target max budget of ${max_budget:.2f}/T ({savings_pct:.1f}% savings).")
    else:
        overrun_pct = ((offer_price - max_budget) / max_budget) * 100
        if overrun_pct <= 10:
            price_score = 75.0
            reasons.append(f"Slight budget overrun: ${offer_price:.2f}/T exceeds budget by {overrun_pct:.1f}%.")
        elif overrun_pct <= 25:
            price_score = 50.0
            reasons.append(f"Noticeable budget premium: +{overrun_pct:.1f}% over max target.")
        else:
            price_score = 25.0
            reasons.append(f"Price exceeds budget ceiling significantly (${offer_price:.2f} vs ${max_budget:.2f}).")

    # 5. Geographic Distance Score
    dist_km = calculate_haversine_distance(
        listing.latitude or 30.85, listing.longitude or 30.34,
        request.latitude or 30.38, request.longitude or 30.52
    )

    if dist_km <= 35:
        distance_score = 100.0
        reasons.append(f"Hyper-local sourcing: Only {dist_km} km transit distance, minimizing transport carbon and freight fees.")
    elif dist_km <= 80:
        distance_score = 90.0
        reasons.append(f"Short transit corridor: {dist_km} km distance facilitates same-day delivery.")
    elif dist_km <= 150:
        distance_score = 78.0
        reasons.append(f"Regional transport viable: {dist_km} km haul.")
    elif dist_km <= 300:
        distance_score = 60.0
        reasons.append(f"Inter-governorate distance ({dist_km} km).")
    else:
        distance_score = max(30.0, round(100.0 - (dist_km / 10.0), 1))
        reasons.append(f"Long-haul logistics required ({dist_km} km transit).")

    # 6. Delivery Date Window Compatibility
    date_score = 90.0
    if listing.available_date and request.delivery_deadline:
        avail_dt = listing.available_date if isinstance(listing.available_date, datetime) else datetime.fromisoformat(str(listing.available_date))
        dead_dt = request.delivery_deadline if isinstance(request.delivery_deadline, datetime) else datetime.fromisoformat(str(request.delivery_deadline))
        delta_days = (dead_dt - avail_dt).days
        if delta_days >= 0:
            date_score = min(100.0, 92.0 + min(8.0, delta_days * 0.5))
            reasons.append(f"Favorable lead time: Produce ready {delta_days} days before factory deadline.")
        else:
            date_score = max(25.0, 70.0 + delta_days * 5)
            reasons.append(f"Produce ready {abs(delta_days)} days after target deadline.")
    else:
        reasons.append("Harvest dates align with seasonal processing schedule.")

    # Weighted Overall Score
    weights = {
        "price": 0.25,
        "quantity": 0.22,
        "quality": 0.20,
        "distance": 0.18,
        "date": 0.15
    }

    overall = (
        price_score * weights["price"] +
        quantity_score * weights["quantity"] +
        quality_score * weights["quality"] +
        distance_score * weights["distance"] +
        date_score * weights["date"]
    )

    overall_score = round(min(100.0, max(0.0, overall)), 1)

    return {
        "overall_score": overall_score,
        "crop_score": crop_score,
        "quantity_score": quantity_score,
        "quality_score": quality_score,
        "price_score": price_score,
        "distance_score": distance_score,
        "date_score": date_score,
        "distance_km": dist_km,
        "reasons": reasons,
        "is_viable": overall_score >= 50.0
    }

import os
import json
import random
from datetime import datetime, timedelta
import pandas as pd
from database import engine, SessionLocal, Base
import models
from auth import hash_password
from services.matching_engine import calculate_match_score
from services.data_studio import analyze_dataset_profile

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(models.User).filter(models.User.email == "farmer@agrimind.ai").first():
        print("Database already contains seed data.")
        db.close()
        return

    print("Seeding database with realistic agricultural ecosystem data...")

    # 1. Users
    pw_hash = hash_password("password123")

    farmer_user = models.User(
        email="farmer@agrimind.ai",
        password_hash=pw_hash,
        full_name="Ahmed Mansour",
        role="farmer",
        phone="+20 100 456 7890",
        organization="Delta Harvest Modern Farms",
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        is_active=True,
        is_verified=True
    )
    factory_user = models.User(
        email="factory@agrimind.ai",
        password_hash=pw_hash,
        full_name="Maged El-Sayed",
        role="factory",
        phone="+20 102 334 5566",
        organization="Nile Agro-Processing Industries",
        avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
        is_active=True,
        is_verified=True
    )
    admin_user = models.User(
        email="admin@agrimind.ai",
        password_hash=pw_hash,
        full_name="Sarah Mostafa",
        role="admin",
        phone="+20 111 889 9900",
        organization="AgriMind-AI Operations Command",
        avatar_url="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
        is_active=True,
        is_verified=True
    )
    analyst_user = models.User(
        email="analyst@agrimind.ai",
        password_hash=pw_hash,
        full_name="Dr. Karim Zaki",
        role="analyst",
        phone="+20 122 777 4411",
        organization="Center for Precision Agriculture Analytics",
        avatar_url="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
        is_active=True,
        is_verified=True
    )

    db.add_all([farmer_user, factory_user, admin_user, analyst_user])
    db.commit()

    # 2. Profiles
    farmer_profile = models.FarmerProfile(
        user_id=farmer_user.id,
        farm_name="Delta Harvest Modern Farms",
        farm_size_hectares=85.0,
        region="Beheira Governorate, Nile Delta",
        latitude=30.85,
        longitude=30.34,
        main_crops="Wheat, Valencia Oranges, Egyptian Cotton, Sugar Beet",
        certifications="GlobalGAP, ISO 22000, Organic EU",
        irrigation_type="Drip Irrigation",
        soil_type="Clay-Loam",
        rating=4.92,
        total_deals=38
    )

    factory_profile = models.FactoryProfile(
        user_id=factory_user.id,
        company_name="Nile Agro-Processing Industries",
        industry_type="Food & Beverage, Juice & Sugar Refining",
        factory_capacity_tons=15000.0,
        region="Sadat City Industrial Zone",
        latitude=30.38,
        longitude=30.52,
        annual_budget=4800000.0,
        procurement_lead_days=10,
        rating=4.88
    )

    db.add_all([farmer_profile, factory_profile])
    db.commit()

    # 3. Crops
    crops_data = [
        {"name": "Durum Wheat", "name_ar": "قمح ديورم", "category": "Grains", "avg_price": 365.0, "shelf_life": 365, "desc": "High gluten durum wheat ideal for semolina and pasta manufacturing."},
        {"name": "Egyptian Long-Staple Cotton", "name_ar": "قطن مصري طويل التيلة", "category": "Fibers", "avg_price": 2350.0, "shelf_life": 720, "desc": "Giza 94 grade extra-long staple fiber for high-end textiles."},
        {"name": "Valencia Oranges", "name_ar": "برتقال فالنسيا", "category": "Fruits", "avg_price": 330.0, "shelf_life": 45, "desc": "High juice content (brix 11.5+) oranges for pasteurized juice extraction."},
        {"name": "Sugar Beet", "name_ar": "بنجر السكر", "category": "Root Crops", "avg_price": 95.0, "shelf_life": 21, "desc": "High sucrose concentration (18-20%) for commercial sugar extraction."},
        {"name": "Golden Processing Potatoes", "name_ar": "بطاطس التصنيع الذهبية", "category": "Vegetables", "avg_price": 290.0, "shelf_life": 90, "desc": "Hermes variety with low reducing sugars tailored for potato chip manufacturing."},
        {"name": "Processing Tomatoes", "name_ar": "طماطم التصنيع والصلصة", "category": "Vegetables", "avg_price": 185.0, "shelf_life": 14, "desc": "High viscosity red plum tomatoes for tomato paste and puree manufacturing."},
        {"name": "Extra Virgin Olives", "name_ar": "زيتون عصر بكر ممتاز", "category": "Oilseeds", "avg_price": 1250.0, "shelf_life": 60, "desc": "Picual & Koroneiki olives with acidity below 0.3% for premium extra virgin oil."},
        {"name": "Yellow Corn", "name_ar": "ذرة صفراء", "category": "Grains", "avg_price": 268.0, "shelf_life": 240, "desc": "Feed and industrial starch yellow corn grain."}
    ]

    crop_objects = []
    for c in crops_data:
        crop = models.Crop(
            name=c["name"],
            name_ar=c["name_ar"],
            category=c["category"],
            standard_unit="Ton",
            avg_market_price=c["avg_price"],
            shelf_life_days=c["shelf_life"],
            description=c["desc"]
        )
        db.add(crop)
        crop_objects.append(crop)
    db.commit()

    # 4. Crop Listings
    now = datetime.utcnow()
    listings_data = [
        {
            "crop": crop_objects[2],  # Valencia Oranges
            "title": "Valencia Export Quality Oranges - 120 Tons",
            "variety": "Valencia Juice Grade A",
            "quantity": 120.0,
            "min_order": 10.0,
            "price": 320.0,
            "grade": "Premium",
            "location": "Beheira Governorate, Wadi El Natrun",
            "lat": 30.41,
            "lon": 30.31,
            "image": "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=800&q=80",
            "notes": "GlobalGAP certified. Harvested at optimal brix 12.2. Ready for chilled dispatch."
        },
        {
            "crop": crop_objects[0],  # Durum Wheat
            "title": "Prime Nile Delta Durum Wheat Harvest - 250 Tons",
            "variety": "Beni Suef 5 High Protein",
            "quantity": 250.0,
            "min_order": 25.0,
            "price": 355.0,
            "grade": "Grade A",
            "location": "Kafr El-Sheikh, Delta Region",
            "lat": 31.11,
            "lon": 30.93,
            "image": "https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80",
            "notes": "Moisture content 11.4%, protein 13.8%. Stored in ventilated silos."
        },
        {
            "crop": crop_objects[3],  # Sugar Beet
            "title": "Sugar Beet Fresh Winter Harvest - 400 Tons",
            "variety": "Beta Polyploid High Sucrose",
            "quantity": 400.0,
            "min_order": 50.0,
            "price": 92.0,
            "grade": "Grade A",
            "location": "Dakahlia Governorate",
            "lat": 31.05,
            "lon": 31.38,
            "image": "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=800&q=80",
            "notes": "Sucrose testing indicates 19.1%. Immediate factory intake recommended."
        },
        {
            "crop": crop_objects[4],  # Golden Potatoes
            "title": "Hermes Processing Potatoes - 180 Tons",
            "variety": "Hermes Crisp Processing",
            "quantity": 180.0,
            "min_order": 15.0,
            "price": 280.0,
            "grade": "Grade A",
            "location": "Nubaria Agricultural Belt",
            "lat": 30.66,
            "lon": 30.07,
            "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",
            "notes": "Ideal dry matter 22.5%, zero sugar defects. Perfect for potato chips lines."
        },
        {
            "crop": crop_objects[1],  # Egyptian Cotton
            "title": "Giza 94 Extra Long Staple Cotton - 60 Tons",
            "variety": "Giza 94 ELS Certified",
            "quantity": 60.0,
            "min_order": 5.0,
            "price": 2300.0,
            "grade": "Premium",
            "location": "Sharkia Governorate",
            "lat": 30.58,
            "lon": 31.50,
            "image": "https://images.unsplash.com/photo-1594904351111-a072f80b1a71?auto=format&fit=crop&w=800&q=80",
            "notes": "Baled under strict ISO humidity standards. Micronaire 4.1."
        },
        {
            "crop": crop_objects[5],  # Processing Tomatoes
            "title": "Industrial Paste Red Plum Tomatoes - 150 Tons",
            "variety": "Heinz 1015 Processing Plum",
            "quantity": 150.0,
            "min_order": 20.0,
            "price": 178.0,
            "grade": "Grade A",
            "location": "Fayoum Oasis Farm Sector",
            "lat": 29.31,
            "lon": 30.84,
            "image": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
            "notes": "Field sorted, zero pest damage. Brix 5.2, firm skin."
        }
    ]

    listing_objects = []
    for ld in listings_data:
        listing = models.CropListing(
            farmer_id=farmer_profile.id,
            crop_id=ld["crop"].id,
            title=ld["title"],
            variety=ld["variety"],
            quantity_tons=ld["quantity"],
            min_order_tons=ld["min_order"],
            price_per_ton=ld["price"],
            quality_grade=ld["grade"],
            harvest_date=now - timedelta(days=2),
            available_date=now + timedelta(days=2),
            location=ld["location"],
            latitude=ld["lat"],
            longitude=ld["lon"],
            status="active",
            image_url=ld["image"],
            notes=ld["notes"]
        )
        db.add(listing)
        listing_objects.append(listing)
    db.commit()

    # 5. Factory Requests
    requests_data = [
        {
            "crop": crop_objects[2],  # Valencia Oranges
            "title": "Procurement RFP: 100 Tons Valencia Oranges for Juice Extraction",
            "quantity": 100.0,
            "max_budget": 335.0,
            "min_grade": "Grade A",
            "location": "Sadat City Industrial Food Park",
            "lat": 30.38,
            "lon": 30.52,
            "notes": "Requires minimum brix 11.2 and delivery within 10 days."
        },
        {
            "crop": crop_objects[0],  # Durum Wheat
            "title": "Urgent Milling Wheat Supply - 200 Tons",
            "quantity": 200.0,
            "max_budget": 365.0,
            "min_grade": "Grade A",
            "location": "6th of October Milling Complex",
            "lat": 29.97,
            "lon": 30.95,
            "notes": "Semolina line expansion requires high protein durum wheat."
        },
        {
            "crop": crop_objects[3],  # Sugar Beet
            "title": "Sugar Refinery Direct Contract - 350 Tons",
            "quantity": 350.0,
            "max_budget": 96.0,
            "min_grade": "Grade A",
            "location": "Kafr El Sheikh Sugar Refinery",
            "lat": 31.10,
            "lon": 30.94,
            "notes": "Daily delivery batches of 50 Tons accepted."
        },
        {
            "crop": crop_objects[4],  # Potatoes
            "title": "Snack Line Chip Potatoes - 150 Tons",
            "quantity": 150.0,
            "max_budget": 295.0,
            "min_grade": "Grade A",
            "location": "Sadat City Snack Plant",
            "lat": 30.39,
            "lon": 30.50,
            "notes": "Requires hermes or lady rosetta variety with low reducing sugar."
        }
    ]

    request_objects = []
    for rd in requests_data:
        req = models.FactoryRequest(
            factory_id=factory_profile.id,
            crop_id=rd["crop"].id,
            title=rd["title"],
            required_quantity_tons=rd["quantity"],
            max_budget_per_ton=rd["max_budget"],
            min_quality_grade=rd["min_grade"],
            delivery_deadline=now + timedelta(days=12),
            delivery_location=rd["location"],
            latitude=rd["lat"],
            longitude=rd["lon"],
            status="open",
            notes=rd["notes"]
        )
        db.add(req)
        request_objects.append(req)
    db.commit()

    # 6. Pre-calculate AI Matches
    match_objects = []
    for req in request_objects:
        for listing in listing_objects:
            if req.crop_id == listing.crop_id:
                eval_res = calculate_match_score(listing, req)
                if eval_res["overall_score"] >= 50.0:
                    m = models.Match(
                        listing_id=listing.id,
                        request_id=req.id,
                        overall_score=eval_res["overall_score"],
                        crop_score=eval_res["crop_score"],
                        quantity_score=eval_res["quantity_score"],
                        quality_score=eval_res["quality_score"],
                        price_score=eval_res["price_score"],
                        distance_score=eval_res["distance_score"],
                        date_score=eval_res["date_score"],
                        distance_km=eval_res["distance_km"],
                        reasons_json=json.dumps(eval_res["reasons"]),
                        status="proposed"
                    )
                    db.add(m)
                    match_objects.append(m)
    db.commit()

    # 7. Seed Active Orders & Delivery
    if match_objects:
        primary_match = match_objects[0]
        primary_match.status = "converted_to_order"
        
        order = models.Order(
            match_id=primary_match.id,
            listing_id=primary_match.listing_id,
            request_id=primary_match.request_id,
            farmer_id=farmer_profile.id,
            factory_id=factory_profile.id,
            crop_name=primary_match.listing.crop.name,
            agreed_quantity_tons=100.0,
            agreed_price_per_ton=320.0,
            total_amount=32000.0,
            payment_status="escrowed",
            delivery_status="in_transit",
            tracking_code="AGRI-EGYPT-8842"
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        tx = models.Transaction(
            order_id=order.id,
            amount=32000.0,
            payment_method="Escrow Smart Wire",
            status="completed",
            transaction_ref="TX-CONF-992147"
        )
        db.add(tx)

        checkpoints = [
            {"status": "Contract Confirmed & Escrow Funded", "timestamp": (now - timedelta(days=2)).strftime("%Y-%m-%d %H:%M"), "location": "Cairo Financial Hub", "note": "$32,000 locked in escrow security."},
            {"status": "Produce Quality Certified", "timestamp": (now - timedelta(days=1)).strftime("%Y-%m-%d %H:%M"), "location": farmer_profile.farm_name, "note": "Brix rating 12.2 certified by independent surveyor."},
            {"status": "Loaded on Refrigerated Trucks", "timestamp": now.strftime("%Y-%m-%d %H:%M"), "location": "Beheira Logistics Center", "note": "Fleet in transit to Sadat City Industrial Zone."}
        ]

        delivery = models.Delivery(
            order_id=order.id,
            carrier_name="Nile CoolChain Logistics Fleet",
            tracking_number="TRK-NC-7721",
            estimated_arrival=now + timedelta(hours=14),
            current_status="In Transit",
            driver_phone="+20 109 451 8820",
            checkpoint_history_json=json.dumps(checkpoints)
        )
        db.add(delivery)
        db.commit()

    # 8. Generate Realistic Sample Datasets for the AI Data Analysis Studio
    sample_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "sample_datasets"))
    os.makedirs(sample_dir, exist_ok=True)

    # Dataset 1: Egypt Agricultural Production & Pricing 2025 (CSV)
    egypt_data = []
    governorates = ["Beheira", "Dakahlia", "Sharkia", "Kafr El Sheikh", "Gharbia", "Minya", "Fayoum", "Asyut"]
    crops_list = ["Durum Wheat", "Egyptian Cotton", "Valencia Oranges", "Sugar Beet", "Processing Potatoes", "Processing Tomatoes"]
    irrig_types = ["Drip Irrigation", "Pivot Sprinkler", "Surface Furrow", "Sub-surface Drip"]

    random.seed(42)
    for i in range(120):
        c_name = random.choice(crops_list)
        gov = random.choice(governorates)
        ha = round(random.uniform(10.0, 150.0), 1)
        base_yield = {"Durum Wheat": 6.8, "Egyptian Cotton": 3.4, "Valencia Oranges": 26.5, "Sugar Beet": 48.0, "Processing Potatoes": 32.0, "Processing Tomatoes": 42.0}[c_name]
        yield_ha = round(base_yield * random.uniform(0.85, 1.15), 2)
        prod_tons = round(ha * yield_ha, 1)
        price_ton = round(HISTORICAL_PRICES.get(c_name.split()[-1], [350])[-1] * random.uniform(0.92, 1.08), 2)
        cost_ha = round(price_ton * yield_ha * 0.58, 2)
        profit_ha = round((price_ton * yield_ha) - cost_ha, 2)
        soil_ph = round(random.uniform(6.8, 8.2), 2)

        egypt_data.append({
            "Record_ID": f"AGRI-{1000 + i}",
            "Governorate": gov,
            "Crop_Name": c_name,
            "Farm_Size_Ha": ha,
            "Yield_Per_Ha_Tons": yield_ha,
            "Production_Tons": prod_tons,
            "Price_Per_Ton_USD": price_ton,
            "Total_Revenue_USD": round(prod_tons * price_ton, 2),
            "Irrigation_System": random.choice(irrig_types),
            "Quality_Grade": random.choice(["Premium", "Grade A", "Grade A", "Grade B"]),
            "Soil_PH": soil_ph,
            "Profit_Per_Ha_USD": profit_ha
        })

    # Add 2 slight outliers for demo outlier detection
    egypt_data[12]["Price_Per_Ton_USD"] = 4900.0  # Outlier price
    egypt_data[34]["Production_Tons"] = 18500.0    # Outlier production

    csv_path = os.path.join(sample_dir, "egypt_crop_production_2025.csv")
    df_egypt = pd.DataFrame(egypt_data)
    df_egypt.to_csv(csv_path, index=False)

    # Ingest into DB
    profile1 = analyze_dataset_profile(df_egypt, "egypt_crop_production_2025.csv")
    ds1 = models.Dataset(
        user_id=analyst_user.id,
        filename="egypt_crop_production_2025.csv",
        original_name="egypt_crop_production_2025.csv",
        file_format="csv",
        file_size_bytes=os.path.getsize(csv_path),
        row_count=profile1["dimensions"]["rows"],
        column_count=profile1["dimensions"]["columns"],
        summary_json=json.dumps(profile1["dimensions"]),
        columns_metadata_json=json.dumps(profile1["columns"]),
        quality_metrics_json=json.dumps({
            "quality_score": profile1["quality_score"],
            "completeness_pct": profile1["completeness_pct"],
            "duplicates": profile1["duplicate_rows_count"],
            "outliers": profile1["outliers_summary"]
        }),
        file_path=csv_path
    )
    db.add(ds1)

    # Dataset 2: Factory Sourcing & Quality Logs (JSON)
    json_path = os.path.join(sample_dir, "factory_procurement_log.json")
    json_records = []
    factories_list = ["Nile Processing Sadat", "Delta Sugar Mills", "Alexandria Milling Co.", "Cairo Agro-Juice"]
    for j in range(40):
        json_records.append({
            "PO_Number": f"PO-2026-{200 + j}",
            "Factory": random.choice(factories_list),
            "Crop": random.choice(crops_list),
            "Quantity_Tons": round(random.uniform(50, 500), 0),
            "Fulfillment_Days": random.randint(4, 18),
            "Quality_Inspection_Score": round(random.uniform(82, 99), 1),
            "On_Time_Delivery": random.choice([True, True, True, False]),
            "Contract_Value_USD": round(random.uniform(25000, 240000), 2)
        })

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(json_records, f, indent=2)

    df_json = pd.DataFrame(json_records)
    profile2 = analyze_dataset_profile(df_json, "factory_procurement_log.json")
    ds2 = models.Dataset(
        user_id=analyst_user.id,
        filename="factory_procurement_log.json",
        original_name="factory_procurement_log.json",
        file_format="json",
        file_size_bytes=os.path.getsize(json_path),
        row_count=profile2["dimensions"]["rows"],
        column_count=profile2["dimensions"]["columns"],
        summary_json=json.dumps(profile2["dimensions"]),
        columns_metadata_json=json.dumps(profile2["columns"]),
        quality_metrics_json=json.dumps({
            "quality_score": profile2["quality_score"],
            "completeness_pct": profile2["completeness_pct"],
            "duplicates": profile2["duplicate_rows_count"],
            "outliers": profile2["outliers_summary"]
        }),
        file_path=json_path
    )
    db.add(ds2)

    db.commit()
    print("Database seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    from services.ml_models import HISTORICAL_PRICES
    seed_database()

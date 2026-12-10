import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="farmer")  # farmer, factory, admin, analyst
    phone = Column(String(50), nullable=True)
    organization = Column(String(255), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    farmer_profile = relationship("FarmerProfile", back_populates="user", uselist=False)
    factory_profile = relationship("FactoryProfile", back_populates="user", uselist=False)
    datasets = relationship("Dataset", back_populates="user")
    notifications = relationship("Notification", back_populates="user")


class FarmerProfile(Base):
    __tablename__ = "farmer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    farm_name = Column(String(255), nullable=False)
    farm_size_hectares = Column(Float, default=10.0)
    region = Column(String(100), default="Nile Delta")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    main_crops = Column(String(255), default="Wheat, Cotton, Oranges")
    certifications = Column(String(255), default="GlobalGAP, ISO 22000")
    irrigation_type = Column(String(100), default="Drip Irrigation")
    soil_type = Column(String(100), default="Clay-Loam")
    rating = Column(Float, default=4.8)
    total_deals = Column(Integer, default=12)

    user = relationship("User", back_populates="farmer_profile")
    crop_listings = relationship("CropListing", back_populates="farmer")


class FactoryProfile(Base):
    __tablename__ = "factory_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    company_name = Column(String(255), nullable=False)
    industry_type = Column(String(100), default="Food & Beverage Processing")
    factory_capacity_tons = Column(Float, default=5000.0)
    region = Column(String(100), default="Sadat City Industrial Zone")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    annual_budget = Column(Float, default=1500000.0)
    procurement_lead_days = Column(Integer, default=14)
    rating = Column(Float, default=4.9)

    user = relationship("User", back_populates="factory_profile")
    purchase_requests = relationship("FactoryRequest", back_populates="factory")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    name_ar = Column(String(100), nullable=False)
    category = Column(String(100), default="Grains")  # Grains, Fruits, Vegetables, Fibers, Oilseeds
    standard_unit = Column(String(20), default="Ton")
    avg_market_price = Column(Float, default=350.0)  # USD / Ton
    shelf_life_days = Column(Integer, default=90)
    description = Column(Text, nullable=True)

    listings = relationship("CropListing", back_populates="crop")
    requests = relationship("FactoryRequest", back_populates="crop")


class CropListing(Base):
    __tablename__ = "crop_listings"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmer_profiles.id"), nullable=False)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=False)
    title = Column(String(255), nullable=False)
    variety = Column(String(100), default="Standard High-Yield")
    quantity_tons = Column(Float, nullable=False)
    min_order_tons = Column(Float, default=5.0)
    price_per_ton = Column(Float, nullable=False)
    quality_grade = Column(String(50), default="Grade A")  # Premium, Grade A, Grade B, Grade C
    harvest_date = Column(DateTime, nullable=True)
    available_date = Column(DateTime, nullable=True)
    location = Column(String(255), default="Beheira Governorate")
    latitude = Column(Float, default=30.85)
    longitude = Column(Float, default=30.34)
    status = Column(String(50), default="active")  # active, reserved, sold, expired
    image_url = Column(String(500), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    farmer = relationship("FarmerProfile", back_populates="crop_listings")
    crop = relationship("Crop", back_populates="listings")
    matches = relationship("Match", back_populates="listing")


class FactoryRequest(Base):
    __tablename__ = "factory_requests"

    id = Column(Integer, primary_key=True, index=True)
    factory_id = Column(Integer, ForeignKey("factory_profiles.id"), nullable=False)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=False)
    title = Column(String(255), nullable=False)
    required_quantity_tons = Column(Float, nullable=False)
    max_budget_per_ton = Column(Float, nullable=False)
    min_quality_grade = Column(String(50), default="Grade A")
    delivery_deadline = Column(DateTime, nullable=True)
    delivery_location = Column(String(255), default="Sadat City Industrial Zone")
    latitude = Column(Float, default=30.38)
    longitude = Column(Float, default=30.52)
    status = Column(String(50), default="open")  # open, matched, fulfilled, cancelled
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    factory = relationship("FactoryProfile", back_populates="purchase_requests")
    crop = relationship("Crop", back_populates="requests")
    matches = relationship("Match", back_populates="request")


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("crop_listings.id"), nullable=False)
    request_id = Column(Integer, ForeignKey("factory_requests.id"), nullable=False)
    overall_score = Column(Float, nullable=False)  # 0 to 100
    crop_score = Column(Float, default=100.0)
    quantity_score = Column(Float, default=85.0)
    quality_score = Column(Float, default=95.0)
    price_score = Column(Float, default=90.0)
    distance_score = Column(Float, default=80.0)
    date_score = Column(Float, default=90.0)
    distance_km = Column(Float, default=45.0)
    reasons_json = Column(Text, default="[]")
    status = Column(String(50), default="proposed")  # proposed, viewed, accepted, rejected, converted_to_order
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    listing = relationship("CropListing", back_populates="matches")
    request = relationship("FactoryRequest", back_populates="matches")
    order = relationship("Order", back_populates="match", uselist=False)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=True)
    listing_id = Column(Integer, ForeignKey("crop_listings.id"), nullable=True)
    request_id = Column(Integer, ForeignKey("factory_requests.id"), nullable=True)
    farmer_id = Column(Integer, ForeignKey("farmer_profiles.id"), nullable=False)
    factory_id = Column(Integer, ForeignKey("factory_profiles.id"), nullable=False)
    crop_name = Column(String(100), default="Wheat")
    agreed_quantity_tons = Column(Float, nullable=False)
    agreed_price_per_ton = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    payment_status = Column(String(50), default="escrowed")  # pending, escrowed, released, refunded
    delivery_status = Column(String(50), default="in_transit")  # scheduled, in_transit, delivered, inspected, completed, cancelled
    tracking_code = Column(String(100), unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)

    match = relationship("Match", back_populates="order")
    transactions = relationship("Transaction", back_populates="order")
    delivery = relationship("Delivery", back_populates="order", uselist=False)
    reviews = relationship("Review", back_populates="order")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    amount = Column(Float, nullable=False)
    payment_method = Column(String(50), default="Escrow Wire Transfer")
    status = Column(String(50), default="completed")  # pending, completed, refunded
    transaction_ref = Column(String(100), unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    order = relationship("Order", back_populates="transactions")


class Delivery(Base):
    __tablename__ = "deliveries"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), unique=True, nullable=False)
    carrier_name = Column(String(100), default="AgriLogistics Pro Fleet")
    tracking_number = Column(String(100), nullable=False)
    estimated_arrival = Column(DateTime, nullable=True)
    actual_arrival = Column(DateTime, nullable=True)
    current_status = Column(String(50), default="On Schedule")
    driver_phone = Column(String(50), default="+20 100 234 5678")
    checkpoint_history_json = Column(Text, default="[]")

    order = relationship("Order", back_populates="delivery")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reviewee_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Float, default=5.0)
    comment = Column(Text, nullable=True)
    role = Column(String(50), default="factory")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    order = relationship("Order", back_populates="reviews")


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    filename = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    file_format = Column(String(20), nullable=False)  # csv, xlsx, xls, json, pdf
    file_size_bytes = Column(Integer, default=0)
    row_count = Column(Integer, default=0)
    column_count = Column(Integer, default=0)
    summary_json = Column(Text, default="{}")
    columns_metadata_json = Column(Text, default="[]")
    quality_metrics_json = Column(Text, default="{}")
    file_path = Column(String(500), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="datasets")
    reports = relationship("AnalysisReport", back_populates="dataset")
    conversations = relationship("AIConversation", back_populates="dataset")


class AnalysisReport(Base):
    __tablename__ = "analysis_reports"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)
    title = Column(String(255), nullable=False)
    report_type = Column(String(50), default="comprehensive")
    insights_json = Column(Text, default="[]")
    visualizations_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    dataset = relationship("Dataset", back_populates="reports")


class AIConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String(255), default="Dataset Analysis Chat")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    dataset = relationship("Dataset", back_populates="conversations")
    messages = relationship("AIMessage", back_populates="conversation", cascade="all, delete-orphan")


class AIMessage(Base):
    __tablename__ = "ai_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("ai_conversations.id"), nullable=False)
    role = Column(String(20), nullable=False)  # user, assistant
    content = Column(Text, nullable=False)
    chart_config_json = Column(Text, nullable=True)
    metrics_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    conversation = relationship("AIConversation", back_populates="messages")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="match")  # match, order, alert, system
    is_read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="notifications")

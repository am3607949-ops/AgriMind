from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    role: str = Field(..., pattern="^(farmer|factory|admin|analyst)$")
    phone: Optional[str] = None
    organization: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    organization: Optional[str] = None
    avatar_url: Optional[str] = None

# Farmer & Crop Schemas
class CropListingCreate(BaseModel):
    crop_id: int
    title: str
    variety: Optional[str] = "Standard High-Yield"
    quantity_tons: float = Field(..., gt=0)
    min_order_tons: float = Field(1.0, gt=0)
    price_per_ton: float = Field(..., gt=0)
    quality_grade: str = "Grade A"
    harvest_date: Optional[datetime] = None
    available_date: Optional[datetime] = None
    location: str
    latitude: Optional[float] = 30.85
    longitude: Optional[float] = 30.34
    image_url: Optional[str] = None
    notes: Optional[str] = None

class CropListingUpdate(BaseModel):
    title: Optional[str] = None
    quantity_tons: Optional[float] = None
    min_order_tons: Optional[float] = None
    price_per_ton: Optional[float] = None
    quality_grade: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

# Factory Request Schemas
class FactoryRequestCreate(BaseModel):
    crop_id: int
    title: str
    required_quantity_tons: float = Field(..., gt=0)
    max_budget_per_ton: float = Field(..., gt=0)
    min_quality_grade: str = "Grade A"
    delivery_deadline: Optional[datetime] = None
    delivery_location: str
    latitude: Optional[float] = 30.38
    longitude: Optional[float] = 30.52
    notes: Optional[str] = None

class FactoryRequestUpdate(BaseModel):
    title: Optional[str] = None
    required_quantity_tons: Optional[float] = None
    max_budget_per_ton: Optional[float] = None
    min_quality_grade: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

# Order Schemas
class OrderCreate(BaseModel):
    match_id: Optional[int] = None
    listing_id: Optional[int] = None
    request_id: Optional[int] = None
    farmer_id: int
    factory_id: int
    agreed_quantity_tons: float
    agreed_price_per_ton: float
    notes: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    delivery_status: Optional[str] = None
    payment_status: Optional[str] = None

class ReviewCreate(BaseModel):
    order_id: int
    rating: float = Field(..., ge=1, le=5)
    comment: str

# Data Studio Schemas
class DataCleaningRequest(BaseModel):
    dataset_id: int
    drop_duplicates: bool = True
    fill_missing: Optional[str] = "median"  # mean, median, drop, none
    remove_outliers_columns: Optional[List[str]] = []

class CustomChartRequest(BaseModel):
    dataset_id: int
    chart_type: str  # bar, line, pie, donut, scatter, area, histogram
    x_axis: str
    y_axis: Optional[str] = None
    aggregation: Optional[str] = "sum"  # sum, avg, count, min, max
    filter_column: Optional[str] = None
    filter_value: Optional[str] = None

class AIChatRequest(BaseModel):
    dataset_id: int
    message: str
    conversation_id: Optional[int] = None

# AI Intelligence Schemas
class PricePredictionRequest(BaseModel):
    crop_name: str
    historical_months: int = 12
    forecast_months: int = 6
    market_scenario: Optional[str] = "baseline"  # baseline, high_inflation, drought

class ProductionForecastRequest(BaseModel):
    crop_name: str
    hectares: float
    region: str
    irrigation_system: str
    fertilizer_intensity: str  # low, medium, high
    rainfall_factor: float = 1.0

class IrrigationInsightRequest(BaseModel):
    crop_name: str
    soil_type: str  # Clay-Loam, Sandy, Silt, Peat
    soil_moisture_pct: float
    temp_celsius: float
    humidity_pct: float
    field_size_hectares: float
    days_since_last_rain: int

class SupplierEvaluationRequest(BaseModel):
    quality_score: float
    delivery_timeliness_pct: float
    contract_adherence_pct: float
    certification_level: str
    esg_compliance_pct: float

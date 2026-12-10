from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import schemas
from services.ml_models import (
    predict_crop_price,
    forecast_crop_production,
    forecast_factory_demand,
    evaluate_supplier,
    calculate_smart_irrigation,
    get_agricultural_market_intelligence
)

router = APIRouter(prefix="/api/intelligence", tags=["Agricultural AI Intelligence"])

@router.post("/price-prediction")
def get_price_prediction(req: schemas.PricePredictionRequest):
    return predict_crop_price(
        crop_name=req.crop_name,
        forecast_months=req.forecast_months,
        scenario=req.market_scenario or "baseline"
    )

@router.post("/production-forecast")
def get_production_forecast(req: schemas.ProductionForecastRequest):
    return forecast_crop_production(
        crop_name=req.crop_name,
        hectares=req.hectares,
        region=req.region,
        irrigation_system=req.irrigation_system,
        fertilizer_intensity=req.fertilizer_intensity,
        rainfall_factor=req.rainfall_factor
    )

@router.get("/demand-forecast")
def get_demand_forecast(crop_name: str = "Wheat"):
    return forecast_factory_demand(crop_name=crop_name)

@router.post("/supplier-evaluation")
def get_supplier_evaluation(req: schemas.SupplierEvaluationRequest):
    return evaluate_supplier(
        quality_score=req.quality_score,
        delivery_timeliness_pct=req.delivery_timeliness_pct,
        contract_adherence_pct=req.contract_adherence_pct,
        certification_level=req.certification_level,
        esg_compliance_pct=req.esg_compliance_pct
    )

@router.post("/smart-irrigation")
def get_smart_irrigation(req: schemas.IrrigationInsightRequest):
    return calculate_smart_irrigation(
        crop_name=req.crop_name,
        soil_type=req.soil_type,
        soil_moisture_pct=req.soil_moisture_pct,
        temp_celsius=req.temp_celsius,
        humidity_pct=req.humidity_pct,
        field_size_hectares=req.field_size_hectares,
        days_since_last_rain=req.days_since_last_rain
    )

@router.get("/market-intelligence")
def get_market_intelligence():
    return get_agricultural_market_intelligence()

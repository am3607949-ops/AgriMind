from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.TokenResponse)
def register_user(req: schemas.UserRegister, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == req.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    hashed = hash_password(req.password)
    user = models.User(
        email=req.email.lower(),
        password_hash=hashed,
        full_name=req.full_name,
        role=req.role,
        phone=req.phone,
        organization=req.organization,
        is_active=True,
        is_verified=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Automatically create associated profile
    if req.role == "farmer":
        farmer = models.FarmerProfile(
            user_id=user.id,
            farm_name=req.organization or f"{req.full_name}'s Farm",
            farm_size_hectares=15.0,
            region="Nile Delta, Egypt",
            latitude=30.85,
            longitude=30.34,
            main_crops="Wheat, Egyptian Cotton, Valencia Oranges"
        )
        db.add(farmer)
    elif req.role == "factory":
        factory = models.FactoryProfile(
            user_id=user.id,
            company_name=req.organization or f"{req.full_name} Processing Co.",
            industry_type="Food & Agro Processing",
            factory_capacity_tons=5000.0,
            region="Sadat City Industrial Zone",
            latitude=30.38,
            longitude=30.52
        )
        db.add(factory)
    db.commit()

    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "phone": user.phone,
            "organization": user.organization,
            "is_verified": user.is_verified
        }
    }

@router.post("/login", response_model=schemas.TokenResponse)
def login_user(req: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == req.email.lower()).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been deactivated. Contact support.")

    token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "phone": user.phone,
            "organization": user.organization,
            "is_verified": user.is_verified
        }
    }

@router.get("/me")
def get_current_user_profile(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile_data = {}
    if user.role == "farmer" and user.farmer_profile:
        profile_data = {
            "profile_id": user.farmer_profile.id,
            "farm_name": user.farmer_profile.farm_name,
            "farm_size_hectares": user.farmer_profile.farm_size_hectares,
            "region": user.farmer_profile.region,
            "main_crops": user.farmer_profile.main_crops,
            "rating": user.farmer_profile.rating,
            "total_deals": user.farmer_profile.total_deals
        }
    elif user.role == "factory" and user.factory_profile:
        profile_data = {
            "profile_id": user.factory_profile.id,
            "company_name": user.factory_profile.company_name,
            "industry_type": user.factory_profile.industry_type,
            "factory_capacity_tons": user.factory_profile.factory_capacity_tons,
            "region": user.factory_profile.region,
            "rating": user.factory_profile.rating
        }

    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "phone": user.phone,
        "organization": user.organization,
        "avatar_url": user.avatar_url,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "profile": profile_data
    }

@router.put("/profile")
def update_profile(req: schemas.UserProfileUpdate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if req.full_name is not None:
        user.full_name = req.full_name
    if req.phone is not None:
        user.phone = req.phone
    if req.organization is not None:
        user.organization = req.organization
    if req.avatar_url is not None:
        user.avatar_url = req.avatar_url
    
    db.commit()
    db.refresh(user)
    return {"status": "success", "message": "Profile updated successfully"}

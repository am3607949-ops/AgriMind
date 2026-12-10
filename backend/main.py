import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base
from seed_data import seed_database

# Routers
from routers.auth_routes import router as auth_router
from routers.farmer_routes import router as farmer_router
from routers.factory_routes import router as factory_router
from routers.matching_routes import router as matching_router
from routers.order_routes import router as order_router
from routers.studio_routes import router as studio_router
from routers.ai_intelligence_routes import router as intelligence_router
from routers.admin_routes import router as admin_router
from routers.analytics_routes import router as analytics_router

app = FastAPI(
    title="AgriMind-AI Platform API",
    description="Intelligent Agricultural Supply Chain Ecosystem connecting Farmers, Factories, Admins, and Data Analysts with ML Intelligence and Dataset Studio.",
    version="2.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Uploads directory
uploads_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "uploads"))
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Include Routers
app.include_router(auth_router)
app.include_router(farmer_router)
app.include_router(factory_router)
app.include_router(matching_router)
app.include_router(order_router)
app.include_router(studio_router)
app.include_router(intelligence_router)
app.include_router(admin_router)
app.include_router(analytics_router)

@app.on_event("startup")
def startup_event():
    print("Initializing AgriMind-AI database schema...")
    Base.metadata.create_all(bind=engine)
    try:
        seed_database()
    except Exception as e:
        print(f"Seed note: {e}")

@app.get("/api")
def root():
    return {
        "platform": "AgriMind-AI",
        "version": "2.0.0",
        "status": "Operational",
        "docs_url": "/docs",
        "features": [
            "AI Smart Matching Engine (0-100 Score with Haversine distance, budget, quality)",
            "AI Data Analysis Studio (CSV, XLSX, XLS, JSON, PDF upload & profiling)",
            "AI Chat With Your Data (Natural language query execution)",
            "Agricultural AI Intelligence (Crop Price & Yield Forecasting, Smart Irrigation)",
            "Role-Based Portals (Farmer, Factory, Administrator, Data Analyst)",
            "Bilingual Interface (English & Arabic RTL)"
        ]
    }

@app.get("/health")
def healthcheck():
    return {"status": "ok", "database": "connected"}

# Serve the built React frontend (single-service deployment)
from fastapi.responses import FileResponse
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.isdir(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        candidate = os.path.join(frontend_dist, full_path)
        if full_path and os.path.isfile(candidate):
            return FileResponse(candidate)
        return FileResponse(os.path.join(frontend_dist, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

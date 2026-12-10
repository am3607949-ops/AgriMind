# AgriMind-AI: Complete AI-Powered Agriculture Platform

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/am3607949-ops/AgriMind?quickstart=1)

**Run it from GitHub:** click the button above. The Codespace installs everything, builds the UI and starts the app on port 8000; open the forwarded port (Ports tab) to use it.

**AgriMind-AI** is an intelligent enterprise agricultural technology ecosystem connecting farmers who produce crops with factories that require agricultural raw materials. The platform integrates a deterministic AI smart matching engine, an AI Data Analysis Studio with conversational dataset questioning, and machine learning modules for crop price forecasting, yield estimation, factory demand projection, and smart irrigation advisory.

---

## 🌟 Key Architecture & Capabilities

### 1. Multi-Stakeholder Role Portals
- **🌾 Farmer Dashboard**: Add harvest listings (variety, tonnage, quality grade, harvest date, GPS coordinates, photo), manage active inventory, receive AI factory matches, accept purchase offers, and track escrow orders.
- **🏭 Factory Dashboard**: Broadcast purchase requests (RFPs), specify minimum quality grades, budget caps, and delivery deadlines, browse certified regional growers, and lock supply contracts.
- **⚡ Administrator Command**: Oversee users (activate/suspend/verify), audit crop listings and factory demands, monitor AI operations, and review system latency and event logs.
- **🔬 Data Analyst Studio**: Upload external datasets, profile data quality health, explore correlation matrices, generate custom Recharts visualizations, and chat with data in plain language.

### 2. Deterministic AI Smart Matching System (0–100 Score)
Unlike heuristic or random generators, AgriMind-AI calculates a multi-attribute mathematical compatibility score:
- **Crop Compatibility**: Binary gatekeeper (exact botanical variety match).
- **Price Compatibility (25%)**: Evaluates offer price against factory maximum budget.
- **Quantity Fulfillment (22%)**: Evaluates ratio of farmer harvest tonnage to factory procurement requirement.
- **Quality Standard (20%)**: Compares listing grade (*Premium*, *Grade A*, *Grade B*, *Grade C*) with factory minimum requirement.
- **Geographic Proximity (18%)**: Calculates transit distance using the **Haversine GPS formula**, optimizing freight costs and carbon footprint.
- **Harvest Lead Time (15%)**: Measures days between produce availability and factory intake deadline.

### 3. AI Data Analysis Studio (Core Module)
- **Supported File Formats**: CSV, XLSX, XLS, JSON, and PDF (tabular extraction).
- **Automated Profiling**: Detects dimensions, column data types (*numeric*, *categorical*, *datetime*, *boolean*, *text*), missing values %, and duplicate row counts.
- **Statistical Outlier Detection**: Identifies anomalous values using the **IQR (Interquartile Range)** method ($Q_1 - 1.5 \times \text{IQR}$ and $Q_3 + 1.5 \times \text{IQR}$).
- **Automated Dashboard Generation**: Auto-creates dynamic Bar, Line, Area, Pie/Donut, and Scatter plots.
- **Custom Chart Visualizer**: Pick X and Y axes, aggregation method (*Sum*, *Average*, *Min*, *Max*, *Count*), and render immediately.
- **Automated Data Cleaning**: 1-click deduplication, null imputation (median/mean/mode), outlier trimming, and download cleaned dataset.
- **AI Chat With Your Data**: Natural language conversational assistant executing real Pandas calculations and returning markdown explanations, calculated metric tables, and Recharts charts directly inside the conversation drawer.

### 4. Agricultural AI Intelligence Suite
1. **Crop Price Prediction**: Fits a Scikit-Learn Polynomial Ridge Regression on historical timeseries, projecting 6 months forward with confidence intervals ($ \pm 1\sigma $) and price driver explanations.
2. **Production & Yield Estimator**: Agronomic calculator factoring in acreage, irrigation system efficiency (*Drip*, *Pivot*, *Sub-surface*, *Flood*), fertilizer level, and weather.
3. **Factory Demand Forecasting**: Projects quarterly raw material consumption across food, milling, sugar refining, and textile sectors.
4. **Supplier Performance Scorecard**: Weighted Multi-Criteria Decision Analysis (*Quality*, *On-Time Delivery*, *Contract Adherence*, *Certifications*, *ESG*).
5. **Smart Irrigation Advisory**: Uses the **FAO-56 Penman-Monteith** evapotranspiration ($ET_c$) model to compute daily water deficit in $\text{m}^3$ and generates a 7-day irrigation schedule.
6. **Agricultural Market Intelligence**: Commodity trade balance, national supply vs demand deficit/surplus, and volatility index.

### 5. Supply Chain Logistics & Escrow
- Complete order lifecycle: *Scheduled* $\rightarrow$ *In Transit* $\rightarrow$ *Delivered* $\rightarrow$ *Inspected* $\rightarrow$ *Completed*.
- Escrow payment status guarantee (*Escrowed* $\rightarrow$ *Released* on quality inspection).
- Refrigerated fleet tracking codes, driver phone contact, and chronological milestone audit checkpoints.

### 6. Bilingual User Interface (English & Arabic RTL)
- 1-click toggle between **English (LTR)** and **العربية (RTL)**.
- Full RTL layout alignment, Cairo/Noto Sans Arabic typography, and complete localized dictionaries.

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

### 1. Backend Setup
```bash
cd backend

# Install dependencies (FastAPI, SQLAlchemy, Pandas, Scikit-Learn, PyPDF, OpenPyXL, etc.)
python -m pip install fastapi uvicorn sqlalchemy pydantic python-jose passlib pandas numpy scikit-learn openpyxl pypdf python-multipart httpx

# Run database migration & seed realistic data
python seed_data.py

# Launch FastAPI backend server (Runs on http://127.0.0.1:8000)
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Setup
```bash
cd frontend

# Install frontend packages (React 18, Vite, TypeScript, Tailwind CSS, Recharts, Lucide)
npm install

# Run Vite development server (Runs on http://127.0.0.1:5173)
npm run dev
```

---

## 🔑 Pre-Loaded Demo Credentials

The platform includes **1-click instant demo switching** from the top navbar, or you can sign in manually with:

| Role | User Name | Email | Password | Organization |
| :--- | :--- | :--- | :--- | :--- |
| **🌾 Farmer** | Ahmed Mansour | `farmer@agrimind.ai` | `password123` | Delta Harvest Modern Farms |
| **🏭 Factory** | Maged El-Sayed | `factory@agrimind.ai` | `password123` | Nile Agro-Processing Industries |
| **⚡ Administrator** | Sarah Mostafa | `admin@agrimind.ai` | `password123` | AgriMind Operations Command |
| **🔬 Data Analyst** | Dr. Karim Zaki | `analyst@agrimind.ai` | `password123` | Precision Agriculture Center |

---

## 📁 Repository Structure
```
agrimind-ai/
├── backend/
│   ├── database.py              # SQLAlchemy engine (SQLite / PostgreSQL)
│   ├── models.py                # 16 Relational ORM models
│   ├── schemas.py               # Pydantic v2 validation models
│   ├── auth.py                  # JWT Auth & PBKDF2 password hashing
│   ├── seed_data.py             # Realistic Middle-Eastern & Global agro seed data
│   ├── main.py                  # FastAPI application entrypoint & static mounts
│   ├── services/
│   │   ├── matching_engine.py   # Multi-factor Haversine matching algorithm (0-100)
│   │   ├── data_studio.py       # File parsing, profiling, IQR outliers, Recharts data
│   │   ├── data_chat.py         # Conversational Pandas analytics query engine
│   │   └── ml_models.py         # Scikit-Learn Ridge & FAO-56 irrigation models
│   ├── routers/
│   │   ├── auth_routes.py       # Authentication, profiles, and demo login
│   │   ├── farmer_routes.py     # Crop listings CRUD & farmer dashboard
│   │   ├── factory_routes.py    # Purchase requests RFP & supplier discovery
│   │   ├── matching_routes.py   # Smart matching matrix & recalculation
│   │   ├── order_routes.py      # Escrow orders, checkpoint updates, tracking
│   │   ├── studio_routes.py     # Dataset upload, profiling, cleaning, chat
│   │   ├── ai_intelligence_routes.py # Price prediction, yield, irrigation, demand
│   │   ├── admin_routes.py      # User moderation & operational event logs
│   │   └── analytics_routes.py  # Platform KPIs, supply vs demand, CSV exports
│   └── sample_datasets/
│       ├── egypt_crop_production_2025.csv
│       └── factory_procurement_log.json
├── frontend/
│   ├── index.html               # Custom favicon & Google Fonts
│   ├── tailwind.config.js       # Forest Green (#174D35), Emerald (#249B62) palette
│   ├── src/
│   │   ├── types/index.ts       # Full TypeScript domain contracts
│   │   ├── services/api.ts      # REST API client
│   │   ├── context/
│   │   │   ├── AuthContext.tsx  # User state & 1-click role logins
│   │   │   └── LanguageContext.tsx # English (LTR) & Arabic (RTL) localization
│   │   ├── components/
│   │   │   ├── layout/          # Navbar & Sidebar
│   │   │   ├── landing/         # SaaS Landing page with live ticker & testimonials
│   │   │   ├── auth/            # AuthModal (Sign In, Sign Up, Quick Demo)
│   │   │   ├── farmer/          # Farmer inventory & add listing modal
│   │   │   ├── factory/         # Factory RFPs & supplier explorer
│   │   │   ├── matching/        # Deterministic Smart Matching Matrix & explainability
│   │   │   ├── studio/          # AI Data Analysis Studio & Chat with Data
│   │   │   ├── intelligence/    # 6 ML modules (Price, Yield, Demand, Irrigation)
│   │   │   ├── orders/          # Fleet delivery tracking & escrow timeline
│   │   │   ├── analytics/       # Platform KPIs & Recharts charts
│   │   │   └── admin/           # User moderation & system health logs
│   │   ├── App.tsx              # Core app container & routing
│   │   └── index.css            # Tailwind base + RTL styling
├── .env.example
└── README.md
```

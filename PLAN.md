# Smart Agri Assist Platform — Architecture & Plan

## 1. Folder Structure

```
smart-agri-assist/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # App factory, extensions, error handlers, CORS
│   │   ├── config.py            # Env-based config (SQLite dev / PostgreSQL prod)
│   │   ├── extensions.py        # db, bcrypt, jwt
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── seed.py              # Realistic Indian agri seed data & 15+ govt schemes
│   │   ├── utils/
│   │   │   ├── auth.py          # Role decorators (farmer, buyer, admin)
│   │   │   ├── uploads.py       # Secure image upload validation (type, size)
│   │   │   └── validators.py    # Input sanitization & validation
│   │   ├── blueprints/
│   │   │   ├── auth.py          # /api/auth/*
│   │   │   ├── disease.py       # /api/disease/* (crop disease CNN)
│   │   │   ├── livestock.py     # /api/livestock/* (symptom-based RF model)
│   │   │   ├── recommend.py     # /api/recommend/* (hybrid rule + sklearn)
│   │   │   ├── marketplace.py   # /api/marketplace/* (listings, orders)
│   │   │   ├── schemes.py       # /api/schemes/* (govt schemes directory)
│   │   │   ├── chatbot.py       # /api/chatbot/* (EN/HI intent + knowledge base)
│   │   │   └── dashboard.py     # /api/dashboard/* (weather, history, risk)
│   │   └── ml/
│   │       ├── crop_disease.py  # OpenCV preprocessing + MobileNetV2 inference
│   │       ├── livestock_model.py # Symptom-based RandomForest inference
│   │       └── crop_recommender.py # Hybrid rule + RandomForest recommender
│   ├── ml_training/
│   │   ├── train_crop_disease.py       # MobileNetV2 transfer learning script
│   │   ├── Crop_Disease_Colab.ipynb    # Colab fallback notebook for PlantVillage
│   │   ├── train_livestock.py          # Symptom-based RandomForest trainer
│   │   ├── train_recommender.py        # Crop/farming recommender trainer
│   │   └── artifacts/                  # Saved .h5/.keras, .joblib, metrics.json
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_marketplace.py
│   │   └── test_ml_apis.py
│   ├── requirements.txt
│   ├── run.py
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/          # AppShell, Sidebar, MobileNav, PageHeader
│   │   │   ├── ui/              # Button, Card, Input, Badge, Skeleton, Toast, EmptyState
│   │   │   └── Logo.jsx         # Custom SVG wordmark
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CropDisease.jsx
│   │   │   ├── Livestock.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   ├── Schemes.jsx
│   │   │   ├── Chatbot.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   └── api.js           # Axios/fetch wrapper with JWT & error handling
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── PLAN.md
└── README.md
```

## 2. Database Schema (SQLAlchemy)

- **User**: `id`, `name`, `phone`, `email` (unique), `password_hash`, `role` (`farmer` | `buyer` | `admin`), `state`, `district`, `village`, `preferred_lang` (`en` | `hi`), `created_at`
- **DiseaseDiagnosis**: `id`, `user_id` (FK), `crop_type`, `image_path`, `predicted_disease`, `confidence`, `treatment`, `prevention`, `created_at`
- **LivestockDiagnosis**: `id`, `user_id` (FK), `animal_type`, `symptoms_json`, `image_path` (nullable), `predicted_condition`, `confidence`, `advice`, `created_at`
- **RecommendationLog**: `id`, `user_id` (FK), `land_size_acres`, `budget_inr`, `soil_type`, `water_availability`, `state`, `season`, `recommended_crops_json`, `estimated_cost`, `expected_yield`, `expected_profit`, `created_at`
- **Listing**: `id`, `farmer_id` (FK), `title`, `crop_name`, `category`, `quantity_kg`, `price_per_kg`, `state`, `district`, `mandi_name`, `image_path`, `description`, `is_active`, `created_at`
- **Order**: `id`, `listing_id` (FK), `buyer_id` (FK), `quantity_kg`, `total_price`, `message`, `status` (`pending` | `accepted` | `rejected` | `completed`), `created_at`
- **GovtScheme**: `id`, `name`, `short_name`, `ministry`, `category`, `eligibility`, `benefits`, `how_to_apply`, `official_url`, `state_scope`

## 3. API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Crop Disease**: `POST /api/disease/predict`, `GET /api/disease/history`, `GET /api/disease/metrics`
- **Livestock**: `POST /api/livestock/diagnose`, `GET /api/livestock/history`
- **Recommendations**: `POST /api/recommend`, `GET /api/recommend/history`
- **Marketplace**: `GET /api/marketplace/listings`, `POST /api/marketplace/listings`, `PUT /api/marketplace/listings/<id>`, `DELETE /api/marketplace/listings/<id>`, `POST /api/marketplace/orders`, `GET /api/marketplace/orders`, `PATCH /api/marketplace/orders/<id>`
- **Schemes**: `GET /api/schemes` (search, category filter)
- **Chatbot**: `POST /api/chatbot/ask` (EN/HI)
- **Dashboard**: `GET /api/dashboard/summary` (weather via OpenWeatherMap + fallback notice, recent diagnoses, recommendations, climate-risk indicator)

## 4. ML Pipelines

1. **Crop Disease Detection**:
   - Preprocessing: OpenCV resize to `224x224`, Gaussian blur `(3,3)`, RGB normalization `[0, 1]`.
   - Model: MobileNetV2 transfer learning (ImageNet base + GlobalAveragePooling2D + Dense softmax) trained on PlantVillage classes.
   - If PlantVillage dataset is not present locally, `train_crop_disease.py` documents the exact dataset path/download needed and `Crop_Disease_Colab.ipynb` is provided; the API returns a clear, honest message if the trained weights file is missing rather than faking predictions.
2. **Livestock Diagnosis**:
   - Honest symptom-based RandomForestClassifier trained on structured veterinary symptom-condition mappings (FMD, Mastitis, Lumpy Skin Disease, Brucellosis, Haemorrhagic Septicaemia, Bloat, etc.), with optional image attachment stored for vet reference.
3. **Farming Recommendation Engine**:
   - Hybrid rule-based filter (soil, water, season, budget) + Scikit-learn RandomForestClassifier/Regressor for crop suitability, cost estimate, expected yield, and profit in INR.

## 5. Design Tokens

- **Palette**:
  - Background: `#FAF7F2` (warm cream)
  - Surface: `#FFFFFF` / `#F3EDE2` (oat/sand)
  - Primary: `#2F5D3A` (deep leaf green)
  - Accent: `#D98A16` (turmeric/marigold)
  - Earth/Text: `#2C221E` (rich soil brown), `#5C4D44` (muted loam)
  - Border: `#E4DCD0`
- **Typography**:
  - Headings: `Fraunces` (warm serif)
  - Body / Devanagari: `Mukta` + `Inter`

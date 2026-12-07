# KisanMitra — Smart Agri Assist Platform

A full-stack agricultural platform for Indian crop and livestock farmers: AI crop disease detection, symptom-based livestock health check, hybrid crop & budget planner, direct farmer-to-buyer mandi marketplace, 16+ central government schemes directory, English/Hindi voice-enabled chatbot, and a farm dashboard with local weather & climate-risk indicators.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, `lucide-react`
- **Backend:** Flask REST API (Blueprints), SQLAlchemy, JWT (`Flask-JWT-Extended`), `bcrypt`
- **Database:** PostgreSQL (Docker) / SQLite fallback for local development
- **ML:** TensorFlow/Keras (MobileNetV2 transfer learning), OpenCV, Scikit-learn (`RandomForestClassifier`)
- **Weather:** OpenWeatherMap API via `.env`

## Quick Start (Local Dev)

### 1. Environment
Copy `.env.example` to `.env` and add:
- `OPENWEATHER_API_KEY` (optional; dashboard shows clearly labeled demo weather if omitted)
- `ANTHROPIC_API_KEY` (optional; `/api/chat` falls back to 5-language rule-based FAQ if omitted)
```bash
cp .env.example .env
```

### Adding a New Language
1. Create `frontend/src/i18n/<code>.json` (copy `en.json` as template).
2. Register the language in `frontend/src/i18n/index.js` (`resources` and `LANGUAGES`).

### 2. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
python ml_training/train_livestock.py
python ml_training/train_recommender.py
python run.py
```
Backend runs at `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 4. Demo Accounts
- **Farmer:** `ramesh@agri.in` / `farmer123`
- **Buyer:** `vikram@mandibuyer.in` / `buyer123`

## One-Command Docker Run
```bash
docker compose up --build
```

## Crop Disease CNN Training (PlantVillage)
Because the PlantVillage dataset (~1.2 GB) is not bundled in git:
1. **Local:** `python backend/ml_training/train_crop_disease.py --data_dir /path/to/PlantVillage`
2. **Colab Fallback:** Open `backend/ml_training/Crop_Disease_Colab.ipynb` on Google Colab (T4 GPU), train, and place `crop_disease_mobilenetv2.keras` + `disease_metrics.json` in `backend/ml_training/artifacts/`.

## Running Tests
```bash
backend\.venv\Scripts\python.exe -m pytest backend\tests -v
```

## Key API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/disease/predict`, `GET /api/disease/history`, `GET /api/disease/metrics`
- `POST /api/livestock/diagnose`, `GET /api/livestock/history`
- `POST /api/recommend`, `GET /api/recommend/history`
- `GET/POST /api/marketplace/listings`, `POST/GET /api/marketplace/orders`, `PATCH /api/marketplace/orders/<id>`
- `GET /api/schemes`
- `POST /api/chatbot/ask`
- `GET /api/dashboard/summary`

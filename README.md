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

## Crop Disease Detection & ML Training

### 1. OpenCV Lesion Detection + RandomForest (Active by Default)
- **Script:** `backend/ml_training/train_leaf_cv.py`
- **How it works:** Extracts HSV color ratios (green, yellow, brown, dark, white) + Canny edge density from `224x224` leaf images and classifies into 5 classes (`98.94%` test accuracy).
- **Bounding-Box Annotation:** `annotate_leaf_lesions()` in `backend/app/ml/crop_disease.py` detects infected lesion contours and draws yellow bounding boxes with the predicted disease label.

### 2. MobileNetV2 Transfer Learning (PlantVillage)
- **Local Training:** `python backend/ml_training/train_crop_disease.py --data_dir /path/to/PlantVillage`
- **Google Colab Fallback:** Open `backend/ml_training/Crop_Disease_Colab.ipynb`, train on T4 GPU, and place `crop_disease_mobilenetv2.keras` + `disease_metrics.json` in `backend/ml_training/artifacts/`.
- **Offline Mobile Export (TFLite):** `python backend/ml_training/export_tflite.py`

### 3. Other Trained Models
- **Livestock Health:** `python backend/ml_training/train_livestock.py` (`98.33%` test accuracy)
- **Pan-India Crop Planner:** `python backend/ml_training/train_recommender.py` (`66.01%` test accuracy across 20 crops & 15 ICAR zones)

## Screenshots

### Dashboard & Leaf Disease Detection

| Pan-India Dashboard (`/`) | Leaf Disease Detection (`/disease`) |
| :---: | :---: |
| ![Pan-India Dashboard](docs/screenshots/dashboard.png) | ![Leaf Disease Detection](docs/screenshots/leaf-check.png) |

### Crop Planner & Kisan Sahayak

| Pan-India Crop & Budget Planner (`/recommend`) | Multilingual Kisan Sahayak (`/sahayak`) |
| :---: | :---: |
| ![Crop & Budget Planner](docs/screenshots/crop-planner.png) | ![Kisan Sahayak Chatbot](docs/screenshots/sahayak.png) |

## Measured Model Metrics

| Model | Dataset / Scope | Metric | Result |
| :--- | :--- | :--- | :--- |
| **Leaf Disease Classifier** (`train_leaf_cv.py`) | OpenCV HSV/Lesion + RandomForest (5 classes) | Test Accuracy / Macro F1 | `98.94%` / `98.94%` |
| **Livestock Health** (`train_livestock.py`) | Symptom-based RandomForest (6 conditions) | Test Accuracy / Macro F1 | `98.33%` / `98.33%` |
| **Pan-India Crop Planner** (`train_recommender.py`) | 20 crops × 15 ICAR zones (8,755 train samples) | Test Accuracy / Macro F1 | `66.01%` / `60.37%` |
| **Backend Automated Suite** (`pytest`) | Auth, Marketplace, ML APIs, 9 States + Edge Cases | Passing Tests | `17 / 17 PASSED` |

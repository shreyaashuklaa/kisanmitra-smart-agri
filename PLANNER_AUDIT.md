# Crop & Budget Planner — Root Cause Audit

## Root Causes Found
1. **`state` is ignored by the ML pipeline**: `backend/app/blueprints/recommend.py` accepts `state` and logs it to `RecommendationLog`, but `recommend_crops()` in `backend/app/ml/crop_recommender.py` does **not** accept `state` or `district` as an input.
2. **Training data lacks state/zone & regional crops**: `backend/ml_training/train_recommender.py` only has 10 generic `CROP_PROFILES` (`Wheat`, `Soybean`, `Cotton`, `Paddy`, `Chickpea`, `Bajra`, `Mustard`, `Maize`, `Groundnut`) with no state/agro-climatic zone features, and no regional crops (Coconut, Black Pepper, Cardamom, Rubber, Jute, Sugarcane, Apple, Saffron, Ragi, etc.).
3. **100% / 0% probability bug**: `RandomForestClassifier` trained on 10 cleanly separated synthetic profiles outputs `1.0` (100%) for one crop and `0.0` (0%) for others.
4. **Frontend limitations**:
   - `State` is a free-text input instead of a searchable dropdown of all 28 states + 8 UTs.
   - No `District` dropdown.
   - Soil types are limited to 4 (`Black`, `Alluvial`, `Red`, `Sandy`); missing `Laterite`, `Loamy`, `Clayey`, `Desert`, `Mountain`.
   - Season is limited to `Kharif` / `Rabi`; missing `Zaid` and `Auto-detect`.
   - Returns top 3 instead of top 5, lacks budget-fit warning, risk notes, yield/profit ranges, and "Ask Sahayak about this plan".

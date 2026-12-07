# Crop Recommender — Model Report

- **Model:** Hybrid Rule-Based Filter + Scikit-learn `RandomForestClassifier`
- **Features:** `land_size_acres`, `budget_inr`, `agro_climatic_zone`, `soil_type`, `water_availability`, `season`
- **Crops Covered:** 20 Indian crops across 15 agro-climatic zones
- **Training Samples:** 8755 | **Test Samples:** 2189
- **Test Accuracy:** 66.01% | **Macro F1:** 60.37%

*Note: Because district-level historical yield datasets are not bundled, the RandomForest is trained on ICAR/DES zone-level agronomic profiles and combined with deterministic rule-based filtering for soil, water, season, and budget.*

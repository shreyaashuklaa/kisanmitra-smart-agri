import io
from tests.conftest import register_and_login


def test_livestock_diagnosis_endpoint(client):
    headers = register_and_login(client, email="ls@agri.in")
    resp = client.post(
        "/api/livestock/diagnose",
        headers=headers,
        json={
            "animal_type": "Cattle",
            "symptoms": ["high_fever", "mouth_blisters", "excessive_salivation"],
        },
    )
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["diagnosis"]["predicted_condition"] == "Foot and Mouth Disease (FMD)"


def test_recommend_endpoint(client):
    headers = register_and_login(client, email="rec@agri.in")
    resp = client.post(
        "/api/recommend",
        headers=headers,
        json={
            "land_size_acres": 3,
            "budget_inr": 45000,
            "soil_type": "Black",
            "water_availability": "Medium",
            "state": "Madhya Pradesh",
            "season": "Kharif",
        },
    )
    assert resp.status_code == 201
    data = resp.get_json()
    assert len(data["details"]["recommended_crops"]) >= 1


def test_disease_predict_rejects_invalid_extension(client):
    headers = register_and_login(client, email="dis@agri.in")
    resp = client.post(
        "/api/disease/predict",
        headers=headers,
        data={"crop_type": "Tomato", "image": (io.BytesIO(b"not an image"), "bad.txt")},
    )
    assert resp.status_code == 400

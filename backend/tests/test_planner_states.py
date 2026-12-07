import pytest
from tests.conftest import register_and_login

STATE_CASES = [
    ("Punjab", "Rabi", "Alluvial", "High"),
    ("Maharashtra", "Kharif", "Black", "Medium"),
    ("Tamil Nadu", "Kharif", "Red", "Medium"),
    ("Kerala", "Kharif", "Laterite", "High"),
    ("Rajasthan", "Rabi", "Sandy", "Low"),
    ("West Bengal", "Kharif", "Alluvial", "High"),
    ("Himachal Pradesh", "Zaid", "Mountain", "Medium"),
    ("Telangana", "Kharif", "Red", "Medium"),
    ("Madhya Pradesh", "Rabi", "Black", "Medium"),
]


@pytest.mark.parametrize("state,season,soil,water", STATE_CASES)
def test_planner_all_states(client, state, season, soil, water):
    headers = register_and_login(client, email=f"{state.replace(' ', '').lower()}@test.in")
    resp = client.post(
        "/api/recommend",
        headers=headers,
        json={
            "land_size_acres": 3,
            "budget_inr": 60000,
            "soil_type": soil,
            "water_availability": water,
            "state": state,
            "season": season,
        },
    )
    assert resp.status_code == 201
    details = resp.get_json()["details"]
    assert details["state"] == state
    assert len(details["recommended_crops"]) >= 2
    scores = [c["suitability_pct"] for c in details["recommended_crops"]]
    assert all(30 <= s <= 95 for s in scores)


def test_planner_invalid_and_edge_inputs(client):
    headers = register_and_login(client, email="edge@test.in")

    # Zero budget
    r1 = client.post(
        "/api/recommend",
        headers=headers,
        json={"land_size_acres": 2, "budget_inr": 0, "state": "Punjab", "season": "Rabi"},
    )
    assert r1.status_code == 400

    # Excessive land size
    r2 = client.post(
        "/api/recommend",
        headers=headers,
        json={"land_size_acres": 9999, "budget_inr": 50000, "state": "Punjab", "season": "Rabi"},
    )
    assert r2.status_code == 400

from tests.conftest import register_and_login


def test_listing_and_order_flow(client):
    farmer_headers = register_and_login(client, email="f1@agri.in", role="farmer")
    buyer_headers = register_and_login(client, email="b1@agri.in", role="buyer")

    create_resp = client.post(
        "/api/marketplace/listings",
        headers=farmer_headers,
        data={
            "title": "Organic Wheat Lot",
            "crop_name": "Wheat",
            "category": "Grains",
            "quantity_kg": "500",
            "price_per_kg": "30",
            "state": "Madhya Pradesh",
            "district": "Sehore",
        },
    )
    assert create_resp.status_code == 201
    listing_id = create_resp.get_json()["listing"]["id"]

    order_resp = client.post(
        "/api/marketplace/orders",
        headers=buyer_headers,
        json={"listing_id": listing_id, "quantity_kg": 100, "message": "Need 100 kg"},
    )
    assert order_resp.status_code == 201
    order_id = order_resp.get_json()["order"]["id"]

    patch_resp = client.patch(
        f"/api/marketplace/orders/{order_id}",
        headers=farmer_headers,
        json={"status": "accepted"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.get_json()["order"]["status"] == "accepted"

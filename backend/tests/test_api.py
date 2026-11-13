import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_get_menu_items():
    response = client.get("/api/menu/items")
    assert response.status_code == 200
    items = response.json()
    assert isinstance(items, list)
    assert len(items) > 0
    assert "price" in items[0]
    assert "name" in items[0]

def test_get_categories():
    response = client.get("/api/menu/categories")
    assert response.status_code == 200
    cats = response.json()
    assert isinstance(cats, list)
    assert len(cats) > 0

def test_get_inventory():
    response = client.get("/api/inventory/ingredients")
    assert response.status_code == 200
    ingredients = response.json()
    assert isinstance(ingredients, list)
    assert len(ingredients) > 0
    assert "stock" in ingredients[0]

def test_optimizer_summary():
    response = client.get("/api/optimizer/summary")
    assert response.status_code == 200
    data = response.json()
    assert "max_estimated_profit" in data
    assert "selected_dishes" in data
    assert "trending_growth_streak_lis" in data
    assert "profit_margin_ranking_quicksort" in data
    assert "pareto_top_80_percent" in data
    assert "pricing_suggestions" in data

def test_order_lifecycle():
    # 1. Place a test order
    payload = {
        "order_type": "takeaway",
        "customer_name": "Automated Tester",
        "customer_email": "tester@domain.com",
        "items": [
            {"menu_item_id": 1, "qty": 1}
        ]
    }
    create_res = client.post("/api/orders", json=payload)
    assert create_res.status_code == 200
    order = create_res.json()
    assert order["id"] is not None
    assert order["status"] == "pending"
    assert order["total"] > 0

    # 2. Query order by ID
    order_id = order["id"]
    get_res = client.get(f"/api/orders/{order_id}")
    assert get_res.status_code == 200
    assert get_res.json()["id"] == order_id


import pytest
from decimal import Decimal
from backend.services.optimizer_engine import quicksort, longest_increasing_subsequence, knapsack
from backend.services.auth import verify_password, get_password_hash

def test_quicksort_margins():
    dishes = [
        {"name": "A", "margin": 15},
        {"name": "B", "margin": 60},
        {"name": "C", "margin": 35},
        {"name": "D", "margin": 50}
    ]
    sorted_dishes = quicksort(dishes, lambda x: x["margin"])
    margins = [d["margin"] for d in sorted_dishes]
    assert margins == [60, 50, 35, 15]

def test_lis_trending():
    # Sequence of sales count
    sales_seq = [10, 22, 9, 33, 21, 50, 41, 60, 80]
    length = longest_increasing_subsequence(sales_seq)
    # Longest subsequence: 10, 22, 33, 50, 60, 80 (len 6)
    assert length == 6

def test_knapsack_optimization():
    dishes = [
        {"name": "Dish1", "profit": Decimal('50.00'), "weight": 5},
        {"name": "Dish2", "profit": Decimal('100.00'), "weight": 10},
        {"name": "Dish3", "profit": Decimal('120.00'), "weight": 15},
    ]
    capacity = 15
    selected, max_val = knapsack(dishes, capacity)
    # Dish1 + Dish2 weight 15, profit 150 > Dish3 weight 15, profit 120
    assert max_val == Decimal('150.00')
    assert len(selected) == 2
    assert {d["name"] for d in selected} == {"Dish1", "Dish2"}

def test_password_hashing():
    pw = "restaurantAdmin#2026"
    hashed = get_password_hash(pw)
    assert verify_password(pw, hashed) is True
    assert verify_password("wrongPassword", hashed) is False


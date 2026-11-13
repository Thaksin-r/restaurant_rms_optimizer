from decimal import Decimal, ROUND_HALF_UP
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.models.models import MenuItem, Ingredient, Recipe, MenuStats, CostAnalysis, Report

def fm(val):
    if val is None:
        val = Decimal('0.00')
    return float(Decimal(str(val)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))

def quicksort(items: List[Dict[str, Any]], key_func) -> List[Dict[str, Any]]:
    """Divide & Conquer QuickSort to rank dishes by profit margin."""
    if len(items) <= 1:
        return items
    pivot = items[0]
    left = [x for x in items[1:] if key_func(x) >= key_func(pivot)]
    right = [x for x in items[1:] if key_func(x) < key_func(pivot)]
    return quicksort(left, key_func) + [pivot] + quicksort(right, key_func)

def longest_increasing_subsequence(seq: List[int]) -> int:
    """Dynamic Programming LIS to detect growth streak in sales sequence."""
    if not seq:
        return 0
    n = len(seq)
    dp = [1] * n
    for i in range(1, n):
        for j in range(i):
            if seq[i] > seq[j]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)

def knapsack(items: List[Dict[str, Any]], capacity: int) -> Tuple[List[Dict[str, Any]], Decimal]:
    """
    0/1 Knapsack Dynamic Programming:
    Maximizes expected profit given total ingredient stock capacity budget.
    """
    n = len(items)
    # Scale capacity if zero or too large
    capacity = max(1, min(capacity, 2000))
    dp = [[Decimal(0)] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        wt = int(items[i - 1]['weight'])
        val = Decimal(str(items[i - 1]['profit']))
        for c in range(1, capacity + 1):
            if wt <= c:
                dp[i][c] = max(val + dp[i - 1][c - wt], dp[i - 1][c])
            else:
                dp[i][c] = dp[i - 1][c]

    selected = []
    c = capacity
    for i in range(n, 0, -1):
        if dp[i][c] != dp[i - 1][c]:
            selected.append(items[i - 1])
            c -= int(items[i - 1]['weight'])

    return selected[::-1], dp[n][capacity]

def run_optimization_engine(db: Session, custom_capacity: int = None) -> Dict[str, Any]:
    """
    Executes the full suite of mathematical algorithms from the original optimizer:
    1. Knapsack 0/1 (DP)
    2. Longest Increasing Subsequence (DP)
    3. QuickSort Profit Margin Ranking
    4. Pareto 80/20 Sales Contribution
    5. Greedy Price & Discount Suggestions
    6. Low Stock Inventory Intelligence
    """
    menu_items = db.query(MenuItem).filter(MenuItem.is_available == True).all()
    if not menu_items:
        return {"error": "No available menu items found."}

    # 1. Compute recipe cost and weights for items
    items = []
    for item in menu_items:
        # Sum recipe ingredient costs and quantity
        recipes = db.query(Recipe).filter(Recipe.menu_item_id == item.id).all()
        ingredient_cost = Decimal('0.00')
        total_qty = Decimal('0.00')
        for r in recipes:
            ing = db.query(Ingredient).filter(Ingredient.id == r.ingredient_id).first()
            if ing:
                ingredient_cost += Decimal(str(ing.cost_price or 0)) * Decimal(str(r.qty_needed))
                total_qty += Decimal(str(r.qty_needed))

        if ingredient_cost == 0 and item.cost_price:
            ingredient_cost = Decimal(str(item.cost_price))
        if total_qty == 0:
            total_qty = Decimal('1.00')

        price = Decimal(str(item.price))
        profit = max(Decimal('0.00'), price - ingredient_cost)
        weight = max(1, int(total_qty))

        items.append({
            "id": item.id,
            "name": item.name,
            "price": fm(price),
            "cost": fm(ingredient_cost),
            "profit": fm(profit),
            "weight": weight,
            "raw_profit": profit,
            "raw_cost": ingredient_cost,
            "raw_price": price
        })

    # 2. Determine Capacity
    total_stock_query = db.query(func.sum(Ingredient.stock)).scalar()
    system_stock = int(total_stock_query or 100)
    capacity = custom_capacity if custom_capacity and custom_capacity > 0 else min(system_stock, 1000)

    # 3. 0/1 Knapsack DP
    selected_items, max_profit = knapsack(items, capacity)
    selected_ids = {it["id"] for it in selected_items}
    rejected_items = [it for it in items if it["id"] not in selected_ids]

    # 4. LIS Growth Trend
    stats = db.query(MenuStats).order_by(MenuStats.menu_item_id).all()
    seq = [int(s.orders_sold or 0) for s in stats]
    trend_score = longest_increasing_subsequence(seq)

    # 5. QuickSort Margin Ranking
    def margin_key(it):
        cost = max(Decimal(str(it["raw_cost"])), Decimal('1.00'))
        return Decimal(str(it["raw_profit"])) / cost

    sorted_by_margin = quicksort(items, margin_key)
    margin_ranking = []
    for it in sorted_by_margin:
        cost = max(Decimal(str(it["raw_cost"])), Decimal('1.00'))
        margin_pct = (Decimal(str(it["raw_profit"])) / cost) * 100
        margin_ranking.append({
            "id": it["id"],
            "name": it["name"],
            "margin_pct": round(float(margin_pct), 2),
            "price": it["price"],
            "profit": it["profit"]
        })

    # 6. Pareto 80/20 Analysis
    stats_sorted = db.query(MenuStats).order_by(MenuStats.orders_sold.desc()).all()
    total_sales_units = sum(int(s.orders_sold or 0) for s in stats_sorted)
    pareto_dishes = []
    cumulative_units = 0
    if total_sales_units > 0:
        for s in stats_sorted:
            cumulative_units += int(s.orders_sold or 0)
            item = db.query(MenuItem).filter(MenuItem.id == s.menu_item_id).first()
            if item:
                pareto_dishes.append({
                    "id": item.id,
                    "name": item.name,
                    "orders_sold": s.orders_sold,
                    "share_pct": round((s.orders_sold / total_sales_units) * 100, 2),
                    "cumulative_pct": round((cumulative_units / total_sales_units) * 100, 2)
                })
            if (cumulative_units / total_sales_units) >= 0.8:
                break

    # 7. Greedy Pricing and Discount Suggestions
    pricing_suggestions = []
    discount_suggestions = []
    for it in items:
        cost = max(Decimal(str(it["raw_cost"])), Decimal('1.00'))
        margin = Decimal(str(it["raw_profit"])) / cost
        if margin < Decimal('0.20'):
            pricing_suggestions.append({
                "id": it["id"],
                "name": it["name"],
                "action": "Increase Price",
                "recommendation": f"Increase price by 10% (current margin only {margin:.1%})",
                "suggested_price": fm(Decimal(str(it["price"])) * Decimal('1.10'))
            })
        elif margin > Decimal('0.60'):
            pricing_suggestions.append({
                "id": it["id"],
                "name": it["name"],
                "action": "Competitive Edge",
                "recommendation": f"Consider 5% discount to drive volume (healthy margin {margin:.1%})",
                "suggested_price": fm(Decimal(str(it["price"])) * Decimal('0.95'))
            })

        if it["raw_profit"] > Decimal('50.00'):
            discount_suggestions.append({
                "id": it["id"],
                "name": it["name"],
                "suggested_discount_pct": 10,
                "reason": f"High absolute margin of ₹{it['profit']} absorbs promotional discount"
            })

    # 8. Low Stock Alerts
    all_ingredients = db.query(Ingredient).all()
    low_stock_alerts = []
    for ing in all_ingredients:
        stock = Decimal(str(ing.stock or 0))
        min_req = Decimal(str(ing.min_required or 0))
        if stock <= min_req:
            shortage = max(Decimal('0.00'), min_req - stock)
            low_stock_alerts.append({
                "id": ing.id,
                "name": ing.name,
                "current_stock": float(stock),
                "min_required": float(min_req),
                "unit": ing.unit,
                "status": "CRITICAL" if stock <= 0 else "LOW",
                "shortage": float(shortage),
                "suggested_reorder": float(Decimal(str(ing.max_capacity or 100)) - stock)
            })

    # 9. Aggregate Totals & DB Logging
    total_revenue_potential = sum(Decimal(str(it["price"])) for it in selected_items)
    total_cost_potential = sum(Decimal(str(it["cost"])) for it in selected_items)

    cost_record = CostAnalysis(
        total_cost=total_cost_potential,
        total_revenue=total_revenue_potential,
        avg_profit_margin=Decimal(str(margin_ranking[0]["margin_pct"])) if margin_ranking else Decimal('0'),
        max_profit=max_profit,
        loss=Decimal('0.00'),
        suggestions="Optimization engine run completed with 0/1 Knapsack & Greedy pricing heuristics."
    )
    db.add(cost_record)

    top_dish_name = selected_items[0]["name"] if selected_items else "N/A"
    least_dish_name = items[-1]["name"] if items else "N/A"
    report_record = Report(
        top_dish=top_dish_name,
        least_dish=least_dish_name,
        total_sales=total_revenue_potential,
        total_profit=max_profit
    )
    db.add(report_record)
    db.commit()

    return {
        "capacity_analyzed": capacity,
        "total_available_stock": system_stock,
        "max_estimated_profit": fm(max_profit),
        "selected_dishes": selected_items,
        "rejected_dishes": rejected_items,
        "trending_growth_streak_lis": trend_score,
        "profit_margin_ranking_quicksort": margin_ranking,
        "pareto_top_80_percent": pareto_dishes,
        "pricing_suggestions": pricing_suggestions,
        "discount_suggestions": discount_suggestions,
        "low_stock_alerts": low_stock_alerts
    }


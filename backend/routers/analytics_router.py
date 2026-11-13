from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date
from decimal import Decimal
from backend.database.session import get_db
from backend.models.models import Order, OrderItem, MenuItem, Ingredient, Customer, MenuStats
from backend.services.auth import require_admin

router = APIRouter(prefix="/api/analytics", tags=["Analytics & KPIs"])

@router.get("/dashboard-stats")
def get_dashboard_stats(db: Session = Depends(get_db), admin=Depends(require_admin)):
    today = date.today()

    # Revenue & Orders today
    today_orders = db.query(Order).filter(func.date(Order.created_at) == today).all()
    today_revenue = sum(float(o.total or 0) for o in today_orders if o.status != 'cancelled')
    total_orders_today = len(today_orders)
    pending_orders = db.query(Order).filter(Order.status == "pending").count()
    completed_orders = db.query(Order).filter(Order.status == "completed").count()

    # All-time revenue
    total_revenue_query = db.query(func.sum(Order.total)).filter(Order.status != 'cancelled').scalar()
    total_revenue = float(total_revenue_query or 0)

    # Low stock ingredients count
    all_ingredients = db.query(Ingredient).all()
    low_stock_count = sum(1 for i in all_ingredients if (i.stock or 0) <= (i.min_required or 0))

    # Best-selling dishes
    top_selling = db.query(MenuStats, MenuItem).join(MenuItem, MenuStats.menu_item_id == MenuItem.id)\
        .order_by(MenuStats.orders_sold.desc()).limit(5).all()
    
    top_dishes_list = []
    for stat, item in top_selling:
        top_dishes_list.append({
            "id": item.id,
            "name": item.name,
            "orders_sold": stat.orders_sold,
            "price": float(item.price)
        })

    # Recent transactions
    recent_orders = db.query(Order).order_by(Order.created_at.desc()).limit(6).all()
    recent_list = []
    for o in recent_orders:
        recent_list.append({
            "id": o.id,
            "customer_name": o.customer.name if o.customer else "Guest",
            "total": float(o.total or 0),
            "status": o.status,
            "created_at": o.created_at
        })

    return {
        "today_revenue": round(today_revenue, 2),
        "total_revenue": round(total_revenue, 2),
        "today_orders": total_orders_today,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "low_stock_count": low_stock_count,
        "best_selling_dishes": top_dishes_list,
        "recent_transactions": recent_list
    }

@router.get("/revenue-trends")
def get_revenue_trends(db: Session = Depends(get_db), admin=Depends(require_admin)):
    # Group by date of order
    daily_stats = db.query(
        func.date(Order.created_at).label("order_date"),
        func.sum(Order.total).label("daily_total"),
        func.count(Order.id).label("order_count")
    ).filter(Order.status != 'cancelled')\
     .group_by(func.date(Order.created_at))\
     .order_by(func.date(Order.created_at).desc()).limit(14).all()

    trends = []
    for s in reversed(daily_stats):
        trends.append({
            "date": str(s.order_date),
            "revenue": float(s.daily_total or 0),
            "orders": s.order_count
        })

    return trends

@router.get("/customers")
def get_customers_list(db: Session = Depends(get_db), admin=Depends(require_admin)):
    customers = db.query(Customer).order_by(Customer.created_at.desc()).all()
    res = []
    for c in customers:
        order_count = len(c.orders)
        total_spend = sum(float(o.total or 0) for o in c.orders if o.status != 'cancelled')
        res.append({
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "phone": c.phone,
            "orders_count": order_count,
            "total_spent": round(total_spend, 2),
            "created_at": c.created_at
        })
    return res


from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime
from sqlalchemy.orm import Session
from backend.config import settings
from backend.database.session import get_db
from backend.models.models import Order, OrderItem, MenuItem, Ingredient, Recipe, Customer, Payment, MenuStats
from backend.schemas.schemas import OrderCreate, OrderOut, OrderItemOut, OrderStatusUpdate
from backend.services.auth import get_current_user, require_admin
from backend.services.websocket_manager import ws_manager

router = APIRouter(prefix="/api/orders", tags=["Orders & Checkout"])

def format_order_response(order: Order) -> OrderOut:
    items_out = []
    for item in order.items:
        items_out.append(OrderItemOut(
            id=item.id,
            menu_item_id=item.menu_item_id,
            dish_name=item.menu_item.name if item.menu_item else "Unknown Dish",
            qty=item.qty,
            unit_price=float(item.unit_price),
            line_total=float(item.line_total)
        ))
    cust_name = order.customer.name if order.customer else "Guest"
    return OrderOut(
        id=order.id,
        order_type=order.order_type,
        status=order.status,
        table_id=order.table_id,
        customer_id=order.customer_id,
        customer_name=cust_name,
        subtotal=float(order.subtotal or 0),
        tax=float(order.tax or 0),
        discount=float(order.discount or 0),
        total=float(order.total or 0),
        created_at=order.created_at,
        closed_at=order.closed_at,
        items=items_out
    )

def deduct_order_ingredients(db: Session, order: Order):
    """
    Checks stock sufficiency for all required ingredients in the order.
    If sufficient, deducts them atomically. If insufficient, raises HTTP 400.
    """
    # 1. Aggregate needed quantities across recipes of all items
    needed_by_ingredient = {}
    for item in order.items:
        recipes = db.query(Recipe).filter(Recipe.menu_item_id == item.menu_item_id).all()
        for r in recipes:
            needed = Decimal(str(r.qty_needed)) * Decimal(str(item.qty))
            needed_by_ingredient[r.ingredient_id] = needed_by_ingredient.get(r.ingredient_id, Decimal('0')) + needed

    # 2. Check stock sufficiency
    insufficient = []
    for ing_id, needed in needed_by_ingredient.items():
        ing = db.query(Ingredient).filter(Ingredient.id == ing_id).with_for_update().first()
        if not ing:
            continue
        if Decimal(str(ing.stock or 0)) < needed:
            insufficient.append(f"{ing.name} (need {needed}{ing.unit}, available {ing.stock}{ing.unit})")

    if insufficient:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient inventory stock: {', '.join(insufficient)}"
        )

    # 3. Deduct stock
    for ing_id, needed in needed_by_ingredient.items():
        ing = db.query(Ingredient).filter(Ingredient.id == ing_id).first()
        if ing:
            ing.stock = max(Decimal('0'), Decimal(str(ing.stock)) - needed)

@router.post("", response_model=OrderOut)
async def create_order(order_in: OrderCreate, db: Session = Depends(get_db)):
    if not order_in.items:
        raise HTTPException(status_code=400, detail="Order items cannot be empty")

    # 1. Identify or create customer
    customer = None
    if order_in.customer_email:
        customer = db.query(Customer).filter(Customer.email == order_in.customer_email).first()
    if not customer:
        customer = Customer(
            name=order_in.customer_name or "Guest",
            phone=order_in.customer_phone,
            email=order_in.customer_email
        )
        db.add(customer)
        db.flush()

    # 2. Build Order and OrderItems
    order = Order(
        order_type=order_in.order_type,
        table_id=order_in.table_id,
        status="pending",
        customer_id=customer.id
    )
    db.add(order)
    db.flush()

    subtotal = Decimal('0.00')
    for ci in order_in.items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == ci.menu_item_id, MenuItem.is_available == True).first()
        if not menu_item:
            raise HTTPException(status_code=400, detail=f"Menu item ID {ci.menu_item_id} is invalid or unavailable")

        unit_price = Decimal(str(menu_item.price))
        line_total = unit_price * Decimal(str(ci.qty))
        subtotal += line_total

        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=menu_item.id,
            qty=ci.qty,
            unit_price=unit_price,
            line_total=line_total
        )
        db.add(order_item)

        # Update stats
        stats = db.query(MenuStats).filter(MenuStats.menu_item_id == menu_item.id).first()
        if stats:
            stats.orders_sold = (stats.orders_sold or 0) + ci.qty
            stats.last_ordered = datetime.utcnow()
        else:
            db.add(MenuStats(menu_item_id=menu_item.id, orders_sold=ci.qty, last_ordered=datetime.utcnow()))

    tax_rate = Decimal(str(settings.TAX_RATE))
    tax = (subtotal * tax_rate).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    total = subtotal + tax

    order.subtotal = subtotal
    order.tax = tax
    order.total = total

    # Check and deduct ingredients
    deduct_order_ingredients(db, order)

    # Automatically add payment placeholder
    payment = Payment(
        order_id=order.id,
        amount=total,
        method="card"
    )
    db.add(payment)

    db.commit()
    db.refresh(order)

    # Broadcast real-time order creation event
    formatted_order = format_order_response(order)
    await ws_manager.broadcast({
        "event": "NEW_ORDER",
        "data": formatted_order.dict()
    })

    return formatted_order

@router.get("", response_model=List[OrderOut])
def list_orders(status: Optional[str] = None, customer_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Order)
    if status:
        query = query.filter(Order.status == status)
    if customer_id:
        query = query.filter(Order.customer_id == customer_id)
    orders = query.order_by(Order.created_at.desc()).all()
    return [format_order_response(o) for o in orders]

@router.get("/{order_id}", response_model=OrderOut)
def get_order_by_id(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return format_order_response(order)

@router.patch("/{order_id}/status", response_model=OrderOut)
async def update_order_status(order_id: int, status_update: OrderStatusUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    new_status = status_update.status.lower()
    valid_statuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    order.status = new_status
    if new_status in ['completed', 'cancelled']:
        order.closed_at = datetime.utcnow()

    db.commit()
    db.refresh(order)

    formatted = format_order_response(order)
    # Broadcast status change to connected clients
    await ws_manager.broadcast({
        "event": "ORDER_STATUS_CHANGED",
        "data": {
            "order_id": order.id,
            "status": new_status,
            "updated_at": datetime.utcnow().isoformat()
        }
    })

    return formatted


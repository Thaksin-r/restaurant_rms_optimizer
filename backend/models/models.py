from sqlalchemy import Column, Integer, String, Numeric, Boolean, DateTime, ForeignKey, Text, Enum, func
from sqlalchemy.orm import relationship
from backend.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum("admin", "customer", name="user_role"), default="customer")
    customer_id = Column(Integer, ForeignKey("customers.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    customer = relationship("Customer", back_populates="user")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    menu_items = relationship("MenuItem", back_populates="category")


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(150), nullable=False, index=True)
    price = Column(Numeric(10, 2), nullable=False)
    cost_price = Column(Numeric(10, 2), nullable=True, default=0.00)
    prep_time = Column(Integer, nullable=True, default=15)
    image_url = Column(String(500), nullable=True)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    category = relationship("Category", back_populates="menu_items")
    recipes = relationship("Recipe", back_populates="menu_item", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="menu_item")
    stats = relationship("MenuStats", back_populates="menu_item", uselist=False, cascade="all, delete-orphan")


class Ingredient(Base):
    __tablename__ = "ingredients"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), unique=True, nullable=False, index=True)
    unit = Column(String(30), nullable=False)
    stock = Column(Numeric(10, 3), default=0.000)
    min_required = Column(Numeric(10, 3), default=0.000)
    max_capacity = Column(Numeric(10, 3), default=100.000)
    cost_price = Column(Numeric(10, 2), default=0.00)
    created_at = Column(DateTime, server_default=func.now())

    recipes = relationship("Recipe", back_populates="ingredient")


class Recipe(Base):
    __tablename__ = "recipe"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id", ondelete="CASCADE"), nullable=False)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id", ondelete="CASCADE"), nullable=False)
    qty_needed = Column(Numeric(10, 3), nullable=False)

    menu_item = relationship("MenuItem", back_populates="recipes")
    ingredient = relationship("Ingredient", back_populates="recipes")


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(15), nullable=True)
    email = Column(String(100), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="customer", uselist=False)
    orders = relationship("Order", back_populates="customer")


class RestaurantTable(Base):
    __tablename__ = "restaurant_tables"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    table_number = Column(String(20), unique=True, nullable=False)
    capacity = Column(Integer, default=4)
    is_occupied = Column(Boolean, default=False)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_type = Column(String(20), default="takeaway", nullable=False) # 'dine-in', 'takeaway'
    table_id = Column(Integer, ForeignKey("restaurant_tables.id", ondelete="SET NULL"), nullable=True)
    status = Column(String(30), default="pending", nullable=False) # 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'
    subtotal = Column(Numeric(12, 2), default=0.00)
    tax = Column(Numeric(12, 2), default=0.00)
    discount = Column(Numeric(12, 2), default=0.00)
    total = Column(Numeric(12, 2), default=0.00)
    customer_id = Column(Integer, ForeignKey("customers.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    closed_at = Column(DateTime, nullable=True)

    customer = relationship("Customer", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id", ondelete="RESTRICT"), nullable=False)
    qty = Column(Integer, nullable=False, default=1)
    unit_price = Column(Numeric(10, 2), nullable=False)
    line_total = Column(Numeric(12, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    menu_item = relationship("MenuItem", back_populates="order_items")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    method = Column(String(50), default="card")
    created_at = Column(DateTime, server_default=func.now())

    order = relationship("Order", back_populates="payments")


class MenuStats(Base):
    __tablename__ = "menu_stats"

    menu_item_id = Column(Integer, ForeignKey("menu_items.id", ondelete="CASCADE"), primary_key=True)
    orders_sold = Column(Integer, default=0)
    last_ordered = Column(DateTime, nullable=True)

    menu_item = relationship("MenuItem", back_populates="stats")


class CostAnalysis(Base):
    __tablename__ = "cost_analysis"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    date_generated = Column(DateTime, default=func.now(), server_default=func.now())
    total_cost = Column(Numeric(12, 2), default=0.00)
    total_revenue = Column(Numeric(12, 2), default=0.00)
    avg_profit_margin = Column(Numeric(10, 4), default=0.0000)
    max_profit = Column(Numeric(12, 2), default=0.00)
    loss = Column(Numeric(12, 2), default=0.00)
    suggestions = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_date = Column(DateTime, default=func.now(), server_default=func.now())
    top_dish = Column(String(150), nullable=True)
    least_dish = Column(String(150), nullable=True)
    total_sales = Column(Numeric(12, 2), default=0.00)
    total_profit = Column(Numeric(12, 2), default=0.00)

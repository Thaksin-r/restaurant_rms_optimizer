from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# --- Auth ---
class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: str
    password: str = Field(..., min_length=6)
    name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = "customer"

class UserLogin(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    email: str
    role: str
    customer_id: Optional[int] = None

# --- Category ---
class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None

class CategoryOut(CategoryBase):
    id: int
    created_at: Optional[datetime] = None
    class Config:
        from_attributes = True

# --- Recipe Link ---
class RecipeItem(BaseModel):
    ingredient_id: int
    qty_needed: float

# --- Menu Item ---
class MenuItemBase(BaseModel):
    category_id: Optional[int] = None
    name: str = Field(..., min_length=1, max_length=150)
    price: float = Field(..., gt=0)
    cost_price: Optional[float] = 0.0
    prep_time: Optional[int] = 15
    image_url: Optional[str] = None
    is_available: Optional[bool] = True

class MenuItemCreate(MenuItemBase):
    recipes: Optional[List[RecipeItem]] = None

class MenuItemUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    prep_time: Optional[int] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None

class MenuItemOut(MenuItemBase):
    id: int
    category_name: Optional[str] = None
    created_at: Optional[datetime] = None
    class Config:
        from_attributes = True

# --- Ingredients (Inventory) ---
class IngredientBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    unit: str = Field(..., min_length=1, max_length=30)
    stock: float = 0.0
    min_required: float = 0.0
    max_capacity: float = 100.0
    cost_price: float = 0.0

class IngredientCreate(IngredientBase):
    pass

class IngredientUpdate(BaseModel):
    name: Optional[str] = None
    unit: Optional[str] = None
    stock: Optional[float] = None
    min_required: Optional[float] = None
    max_capacity: Optional[float] = None
    cost_price: Optional[float] = None

class IngredientStockAdjust(BaseModel):
    amount: float # Positive to add, negative to subtract
    action: str = "adjust" # 'adjust' or 'set'

class IngredientOut(IngredientBase):
    id: int
    status: Optional[str] = "NORMAL"
    created_at: Optional[datetime] = None
    class Config:
        from_attributes = True

# --- Recipe Mapping ---
class RecipeOut(BaseModel):
    id: int
    menu_item_id: int
    ingredient_id: int
    ingredient_name: Optional[str] = None
    dish_name: Optional[str] = None
    qty_needed: float
    unit: Optional[str] = None
    class Config:
        from_attributes = True

# --- Orders ---
class CartItem(BaseModel):
    menu_item_id: int
    qty: int = Field(..., gt=0)

class OrderCreate(BaseModel):
    order_type: str = "takeaway" # 'takeaway' or 'dine-in'
    table_id: Optional[int] = None
    customer_name: Optional[str] = "Guest"
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None
    items: List[CartItem]

class OrderStatusUpdate(BaseModel):
    status: str # 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'

class OrderItemOut(BaseModel):
    id: int
    menu_item_id: int
    dish_name: str
    qty: int
    unit_price: float
    line_total: float
    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    order_type: str
    status: str
    table_id: Optional[int] = None
    customer_id: Optional[int] = None
    customer_name: Optional[str] = None
    subtotal: float
    tax: float
    discount: float
    total: float
    created_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    items: List[OrderItemOut] = []
    class Config:
        from_attributes = True

# --- Optimization Request ---
class OptimizationRunRequest(BaseModel):
    capacity: Optional[int] = None

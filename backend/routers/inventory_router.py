from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from sqlalchemy.orm import Session
from decimal import Decimal
from backend.database.session import get_db
from backend.models.models import Ingredient, Recipe, MenuItem
from backend.schemas.schemas import IngredientOut, IngredientCreate, IngredientUpdate, IngredientStockAdjust, RecipeOut, RecipeItem
from backend.services.auth import require_admin
from backend.services.websocket_manager import ws_manager

router = APIRouter(prefix="/api/inventory", tags=["Inventory & Recipes"])

# --- Ingredients ---
@router.get("/ingredients", response_model=List[IngredientOut])
def get_ingredients(db: Session = Depends(get_db)):
    rows = db.query(Ingredient).order_by(Ingredient.name).all()
    results = []
    for r in rows:
        st = float(r.stock or 0)
        mr = float(r.min_required or 0)
        status_label = "CRITICAL" if st <= 0 else ("LOW" if st <= mr else "NORMAL")
        results.append(IngredientOut(
            id=r.id,
            name=r.name,
            unit=r.unit,
            stock=st,
            min_required=mr,
            max_capacity=float(r.max_capacity or 100),
            cost_price=float(r.cost_price or 0),
            status=status_label,
            created_at=r.created_at
        ))
    return results

@router.post("/ingredients", response_model=IngredientOut)
def create_ingredient(ing: IngredientCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    existing = db.query(Ingredient).filter(Ingredient.name == ing.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Ingredient already exists")
    new_ing = Ingredient(
        name=ing.name,
        unit=ing.unit,
        stock=ing.stock,
        min_required=ing.min_required,
        max_capacity=ing.max_capacity,
        cost_price=ing.cost_price
    )
    db.add(new_ing)
    db.commit()
    db.refresh(new_ing)
    return IngredientOut(
        id=new_ing.id,
        name=new_ing.name,
        unit=new_ing.unit,
        stock=float(new_ing.stock),
        min_required=float(new_ing.min_required),
        max_capacity=float(new_ing.max_capacity),
        cost_price=float(new_ing.cost_price),
        status="NORMAL",
        created_at=new_ing.created_at
    )

@router.put("/ingredients/{ing_id}", response_model=IngredientOut)
def update_ingredient(ing_id: int, ing: IngredientUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    target = db.query(Ingredient).filter(Ingredient.id == ing_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Ingredient not found")
    if ing.name is not None: target.name = ing.name
    if ing.unit is not None: target.unit = ing.unit
    if ing.stock is not None: target.stock = ing.stock
    if ing.min_required is not None: target.min_required = ing.min_required
    if ing.max_capacity is not None: target.max_capacity = ing.max_capacity
    if ing.cost_price is not None: target.cost_price = ing.cost_price

    db.commit()
    db.refresh(target)
    st = float(target.stock)
    mr = float(target.min_required)
    return IngredientOut(
        id=target.id,
        name=target.name,
        unit=target.unit,
        stock=st,
        min_required=mr,
        max_capacity=float(target.max_capacity),
        cost_price=float(target.cost_price),
        status="CRITICAL" if st <= 0 else ("LOW" if st <= mr else "NORMAL"),
        created_at=target.created_at
    )

@router.post("/ingredients/{ing_id}/adjust")
async def adjust_stock(ing_id: int, adjust: IngredientStockAdjust, db: Session = Depends(get_db), admin=Depends(require_admin)):
    target = db.query(Ingredient).filter(Ingredient.id == ing_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Ingredient not found")

    cur_stock = Decimal(str(target.stock or 0))
    max_cap = Decimal(str(target.max_capacity or 100))

    if adjust.action == "set":
        new_val = Decimal(str(adjust.amount))
    else:
        new_val = cur_stock + Decimal(str(adjust.amount))

    # Clamp bounds
    if new_val < Decimal('0'):
        new_val = Decimal('0.000')
    if new_val > max_cap:
        new_val = max_cap

    target.stock = new_val
    db.commit()
    db.refresh(target)

    # Broadcast inventory update event
    await ws_manager.broadcast({
        "event": "INVENTORY_UPDATED",
        "data": {
            "ingredient_id": target.id,
            "name": target.name,
            "new_stock": float(target.stock),
            "unit": target.unit,
            "is_low": float(target.stock) <= float(target.min_required)
        }
    })

    return {
        "id": target.id,
        "name": target.name,
        "stock": float(target.stock),
        "min_required": float(target.min_required),
        "max_capacity": float(target.max_capacity),
        "unit": target.unit
    }

@router.delete("/ingredients/{ing_id}")
def delete_ingredient(ing_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    target = db.query(Ingredient).filter(Ingredient.id == ing_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Ingredient not found")
    db.delete(target)
    db.commit()
    return {"message": "Ingredient deleted successfully", "id": ing_id}

# --- Recipes ---
@router.get("/recipes", response_model=List[RecipeOut])
def list_recipes(db: Session = Depends(get_db)):
    rows = db.query(Recipe).all()
    results = []
    for r in rows:
        results.append(RecipeOut(
            id=r.id,
            menu_item_id=r.menu_item_id,
            ingredient_id=r.ingredient_id,
            dish_name=r.menu_item.name if r.menu_item else "Unknown Dish",
            ingredient_name=r.ingredient.name if r.ingredient else "Unknown Ingredient",
            qty_needed=float(r.qty_needed),
            unit=r.ingredient.unit if r.ingredient else "unit"
        ))
    return results

@router.post("/recipes")
def add_recipe_link(item: RecipeItem, menu_item_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    # Check if link exists
    existing = db.query(Recipe).filter(
        Recipe.menu_item_id == menu_item_id,
        Recipe.ingredient_id == item.ingredient_id
    ).first()
    if existing:
        existing.qty_needed = item.qty_needed
        db.commit()
        return {"message": "Recipe link updated", "id": existing.id}

    rec = Recipe(
        menu_item_id=menu_item_id,
        ingredient_id=item.ingredient_id,
        qty_needed=item.qty_needed
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"message": "Recipe linked successfully", "id": rec.id}

@router.delete("/recipes/{recipe_id}")
def delete_recipe(recipe_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    rec = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recipe not found")
    db.delete(rec)
    db.commit()
    return {"message": "Recipe deleted successfully", "id": recipe_id}


from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.models.models import MenuItem, Category, Recipe, Ingredient
from backend.schemas.schemas import MenuItemOut, MenuItemCreate, MenuItemUpdate, CategoryOut, CategoryBase
from backend.services.auth import require_admin

router = APIRouter(prefix="/api/menu", tags=["Menu & Categories"])

# --- Categories ---
@router.get("/categories", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.name).all()

@router.post("/categories", response_model=CategoryOut)
def create_category(cat: CategoryBase, db: Session = Depends(get_db), admin=Depends(require_admin)):
    existing = db.query(Category).filter(Category.name == cat.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")
    new_cat = Category(name=cat.name, description=cat.description)
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat

# --- Menu Items ---
@router.get("/items", response_model=List[MenuItemOut])
def get_menu_items(
    category_id: Optional[int] = None,
    available_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(MenuItem)
    if category_id:
        query = query.filter(MenuItem.category_id == category_id)
    if available_only:
        query = query.filter(MenuItem.is_available == True)
    
    items = query.order_by(MenuItem.name).all()
    results = []
    for item in items:
        cat_name = item.category.name if item.category else "Uncategorized"
        results.append(MenuItemOut(
            id=item.id,
            category_id=item.category_id,
            name=item.name,
            price=float(item.price),
            cost_price=float(item.cost_price or 0),
            prep_time=item.prep_time,
            image_url=item.image_url,
            is_available=item.is_available,
            category_name=cat_name,
            created_at=item.created_at
        ))
    return results

@router.get("/items/{item_id}", response_model=MenuItemOut)
def get_menu_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    cat_name = item.category.name if item.category else "Uncategorized"
    return MenuItemOut(
        id=item.id,
        category_id=item.category_id,
        name=item.name,
        price=float(item.price),
        cost_price=float(item.cost_price or 0),
        prep_time=item.prep_time,
        image_url=item.image_url,
        is_available=item.is_available,
        category_name=cat_name,
        created_at=item.created_at
    )

@router.post("/items", response_model=MenuItemOut)
def create_menu_item(item_in: MenuItemCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    new_item = MenuItem(
        category_id=item_in.category_id,
        name=item_in.name,
        price=item_in.price,
        cost_price=item_in.cost_price,
        prep_time=item_in.prep_time,
        image_url=item_in.image_url,
        is_available=item_in.is_available
    )
    db.add(new_item)
    db.flush()

    if item_in.recipes:
        for r in item_in.recipes:
            recipe = Recipe(
                menu_item_id=new_item.id,
                ingredient_id=r.ingredient_id,
                qty_needed=r.qty_needed
            )
            db.add(recipe)

    db.commit()
    db.refresh(new_item)
    cat_name = new_item.category.name if new_item.category else "Uncategorized"
    return MenuItemOut(
        id=new_item.id,
        category_id=new_item.category_id,
        name=new_item.name,
        price=float(new_item.price),
        cost_price=float(new_item.cost_price or 0),
        prep_time=new_item.prep_time,
        image_url=new_item.image_url,
        is_available=new_item.is_available,
        category_name=cat_name,
        created_at=new_item.created_at
    )

@router.put("/items/{item_id}", response_model=MenuItemOut)
def update_menu_item(item_id: int, item_in: MenuItemUpdate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    if item_in.name is not None: item.name = item_in.name
    if item_in.price is not None: item.price = item_in.price
    if item_in.cost_price is not None: item.cost_price = item_in.cost_price
    if item_in.category_id is not None: item.category_id = item_in.category_id
    if item_in.prep_time is not None: item.prep_time = item_in.prep_time
    if item_in.image_url is not None: item.image_url = item_in.image_url
    if item_in.is_available is not None: item.is_available = item_in.is_available

    db.commit()
    db.refresh(item)
    cat_name = item.category.name if item.category else "Uncategorized"
    return MenuItemOut(
        id=item.id,
        category_id=item.category_id,
        name=item.name,
        price=float(item.price),
        cost_price=float(item.cost_price or 0),
        prep_time=item.prep_time,
        image_url=item.image_url,
        is_available=item.is_available,
        category_name=cat_name,
        created_at=item.created_at
    )

@router.delete("/items/{item_id}")
def delete_menu_item(item_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Dish deleted successfully", "id": item_id}


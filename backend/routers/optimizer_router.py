from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.schemas.schemas import OptimizationRunRequest
from backend.services.optimizer_engine import run_optimization_engine
from backend.services.auth import require_admin

router = APIRouter(prefix="/api/optimizer", tags=["Optimization Engine"])

@router.post("/run")
def run_optimization(req: OptimizationRunRequest = None, db: Session = Depends(get_db), admin=Depends(require_admin)):
    capacity = req.capacity if req else None
    results = run_optimization_engine(db, custom_capacity=capacity)
    return results

@router.get("/summary")
def get_optimization_summary(db: Session = Depends(get_db)):
    results = run_optimization_engine(db)
    return results


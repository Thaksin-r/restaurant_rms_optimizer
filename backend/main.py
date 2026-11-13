import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.routers import auth_router, menu_router, inventory_router, orders_router, optimizer_router, analytics_router
from backend.services.websocket_manager import ws_manager

app = FastAPI(
    title="Restaurant RMS API",
    description="High-performance Restaurant Management & Optimization System API",
    version="2.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router.router)
app.include_router(menu_router.router)
app.include_router(inventory_router.router)
app.include_router(orders_router.router)
app.include_router(optimizer_router.router)
app.include_router(analytics_router.router)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Restaurant RMS Backend",
        "version": "2.0.0"
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, listen for ping/pong
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception:
        ws_manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host=settings.HOST, port=settings.PORT, reload=True)


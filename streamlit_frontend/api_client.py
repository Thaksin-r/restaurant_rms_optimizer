import os
from typing import Any, Dict, List, Optional
import requests

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass


DEFAULT_API_URL = "http://127.0.0.1:8000"
REQUEST_TIMEOUT_SECONDS = 15


class ApiError(Exception):
    """Raised when the FastAPI backend is unreachable or returns an HTTP/JSON error."""

    def __init__(self, message: str, status_code: Optional[int] = None):
        super().__init__(message)
        self.status_code = status_code


def get_api_base_url() -> str:
    """Read RMS_API_URL from environment, defaulting to local FastAPI."""
    return os.getenv("RMS_API_URL", DEFAULT_API_URL).strip().rstrip("/")


def _request(
    method: str,
    path: str,
    token: Optional[str] = None,
    json_body: Optional[Dict[str, Any]] = None,
    params: Optional[Dict[str, Any]] = None,
    timeout: int = REQUEST_TIMEOUT_SECONDS,
) -> Any:
    url = f"{get_api_base_url()}{path}"
    headers: Dict[str, str] = {"Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = requests.request(
            method=method,
            url=url,
            headers=headers,
            json=json_body,
            params=params,
            timeout=timeout,
        )
    except requests.ConnectionError:
        raise ApiError(
            f"Cannot connect to backend at {get_api_base_url()}. Ensure FastAPI is running."
        )
    except requests.Timeout:
        raise ApiError(f"Request to {path} timed out after {timeout}s.")
    except requests.RequestException as exc:
        raise ApiError(f"Network error calling {path}: {exc}")

    if response.status_code >= 400:
        detail = f"HTTP {response.status_code}"
        try:
            err_json = response.json()
            if isinstance(err_json, dict) and "detail" in err_json:
                detail = str(err_json["detail"])
        except ValueError:
            pass
        raise ApiError(detail, status_code=response.status_code)

    try:
        return response.json()
    except ValueError:
        raise ApiError(f"Invalid JSON returned by {path}", status_code=response.status_code)


# --- Health ---

def get_health() -> Dict[str, Any]:
    return _request("GET", "/health")


# --- Authentication ---

def login(username: str, password: str) -> Dict[str, Any]:
    return _request(
        "POST",
        "/api/auth/login",
        json_body={"username": username, "password": password},
    )


def get_current_user(token: str) -> Dict[str, Any]:
    return _request("GET", "/api/auth/me", token=token)


# --- Analytics ---

def get_dashboard_stats(token: str) -> Dict[str, Any]:
    return _request("GET", "/api/analytics/dashboard-stats", token=token)


def get_revenue_trends(token: str) -> List[Dict[str, Any]]:
    return _request("GET", "/api/analytics/revenue-trends", token=token)


# --- Menu & Categories ---

def get_categories() -> List[Dict[str, Any]]:
    return _request("GET", "/api/menu/categories")


def create_category(token: str, name: str, description: Optional[str] = None) -> Dict[str, Any]:
    return _request(
        "POST",
        "/api/menu/categories",
        token=token,
        json_body={"name": name, "description": description or None},
    )


def get_menu_items(
    category_id: Optional[int] = None, available_only: bool = False
) -> List[Dict[str, Any]]:
    params: Dict[str, Any] = {"available_only": available_only}
    if category_id is not None:
        params["category_id"] = category_id
    return _request("GET", "/api/menu/items", params=params)


def create_menu_item(token: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    return _request("POST", "/api/menu/items", token=token, json_body=payload)


def update_menu_item(token: str, item_id: int, payload: Dict[str, Any]) -> Dict[str, Any]:
    return _request("PUT", f"/api/menu/items/{item_id}", token=token, json_body=payload)


def delete_menu_item(token: str, item_id: int) -> Dict[str, Any]:
    return _request("DELETE", f"/api/menu/items/{item_id}", token=token)


# --- Inventory & Ingredients ---

def get_ingredients(token: str) -> List[Dict[str, Any]]:
    return _request("GET", "/api/inventory/ingredients", token=token)


def create_ingredient(token: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    return _request("POST", "/api/inventory/ingredients", token=token, json_body=payload)


def update_ingredient(token: str, ing_id: int, payload: Dict[str, Any]) -> Dict[str, Any]:
    return _request("PUT", f"/api/inventory/ingredients/{ing_id}", token=token, json_body=payload)


def adjust_ingredient_stock(
    token: str, ing_id: int, amount: float, action: str = "adjust"
) -> Dict[str, Any]:
    return _request(
        "POST",
        f"/api/inventory/ingredients/{ing_id}/adjust",
        token=token,
        json_body={"amount": amount, "action": action},
    )


def delete_ingredient(token: str, ing_id: int) -> Dict[str, Any]:
    return _request("DELETE", f"/api/inventory/ingredients/{ing_id}", token=token)


# --- Recipes ---

def get_recipes(token: str) -> List[Dict[str, Any]]:
    return _request("GET", "/api/inventory/recipes", token=token)


def save_recipe_link(
    token: str, menu_item_id: int, ingredient_id: int, qty_needed: float
) -> Dict[str, Any]:
    return _request(
        "POST",
        "/api/inventory/recipes",
        token=token,
        params={"menu_item_id": menu_item_id},
        json_body={"ingredient_id": ingredient_id, "qty_needed": qty_needed},
    )


def delete_recipe_link(token: str, recipe_id: int) -> Dict[str, Any]:
    return _request("DELETE", f"/api/inventory/recipes/{recipe_id}", token=token)


# --- Orders ---

def get_orders(token: str, status: Optional[str] = None) -> List[Dict[str, Any]]:
    params: Dict[str, Any] = {}
    if status and status != "all":
        params["status"] = status
    return _request("GET", "/api/orders", token=token, params=params)


def update_order_status(token: str, order_id: int, status: str) -> Dict[str, Any]:
    return _request(
        "PATCH",
        f"/api/orders/{order_id}/status",
        token=token,
        json_body={"status": status},
    )


# --- Optimizer ---

def get_optimizer_summary(token: str) -> Dict[str, Any]:
    return _request("GET", "/api/optimizer/summary", token=token)


def run_optimizer(token: str, capacity: Optional[int] = None) -> Dict[str, Any]:
    body = {"capacity": capacity} if capacity is not None else {}
    return _request(
        "POST", "/api/optimizer/run", token=token, json_body=body, timeout=30
    )

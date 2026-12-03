import streamlit as st
from api_client import ApiError, get_orders, update_order_status
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Order Management — Le Jardin RMS", page_icon="🧾", layout="wide")

require_role(STAFF_ROLES)
token = st.session_state["token"]

ALLOWED_FORWARD_STATUSES = ["pending", "confirmed", "preparing", "ready", "completed"]
FILTER_STATUSES = ["all", "pending", "confirmed", "preparing", "ready", "completed", "cancelled"]

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Order Management")
    st.caption("Inspect kitchen tickets and update order preparation status.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

status_filter = st.selectbox("Filter by Status", FILTER_STATUSES, index=0)

try:
    with st.spinner("Loading orders..."):
        orders = get_orders(token, status=status_filter)
except ApiError as exc:
    st.error(f"Failed to load orders: {exc}")
    st.stop()

st.info(
    "Order creation and cancellation are disabled in this edition. "
    "Customer personal details are omitted from this view."
)

if not orders:
    st.info(f"No orders found for filter `{status_filter}`.")
    st.stop()

st.subheader(f"Orders ({len(orders)})")
st.dataframe(
    [
        {
            "Order ID": o.get("id"),
            "Type": o.get("order_type"),
            "Table": o.get("table_id") or "—",
            "Status": o.get("status"),
            "Items": ", ".join(f"{it.get('dish_name')} ×{it.get('qty')}" for it in o.get("items", [])),
            "Subtotal (₹)": o.get("subtotal"),
            "Tax (₹)": o.get("tax"),
            "Total (₹)": o.get("total"),
            "Created At": o.get("created_at"),
        }
        for o in orders
    ],
    use_container_width=True,
    hide_index=True,
)

st.divider()
st.subheader("Update Order Status")

updatable = [o for o in orders if o.get("status") != "cancelled"]
if not updatable:
    st.info("No active non-cancelled orders available to update.")
else:
    order_map = {
        f"Order #{o['id']} — {o['status'].upper()} (₹{o['total']})": o
        for o in updatable
    }
    selected_label = st.selectbox("Select Order", list(order_map.keys()))
    selected_order = order_map[selected_label]

    current_status = selected_order.get("status", "pending")
    default_idx = (
        ALLOWED_FORWARD_STATUSES.index(current_status)
        if current_status in ALLOWED_FORWARD_STATUSES
        else 0
    )

    with st.form("update_order_status_form"):
        new_status = st.selectbox("New Status", ALLOWED_FORWARD_STATUSES, index=default_idx)
        submitted = st.form_submit_button("Update Status", type="primary")

    if submitted:
        if new_status == current_status:
            st.info(f"Order #{selected_order['id']} is already `{current_status}`.")
        else:
            try:
                with st.spinner("Updating order status..."):
                    updated = update_order_status(token, selected_order["id"], new_status)
                st.success(f"Order #{updated['id']} updated to `{updated['status']}`.")
            except ApiError as exc:
                st.error(f"Failed to update order status: {exc}")

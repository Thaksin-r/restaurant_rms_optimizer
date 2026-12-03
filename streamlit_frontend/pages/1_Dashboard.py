import streamlit as st
from api_client import ApiError, get_dashboard_stats, get_revenue_trends
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Dashboard — Le Jardin RMS", page_icon="📊", layout="wide")

user = require_role(STAFF_ROLES)
token = st.session_state["token"]
is_admin = user.get("role") == "admin"

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Operations Dashboard")
    st.caption("Live metrics from `/api/analytics/dashboard-stats`.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

try:
    with st.spinner("Loading dashboard metrics..."):
        stats = get_dashboard_stats(token)
except ApiError as exc:
    st.error(f"Failed to load dashboard stats: {exc}")
    st.stop()

m1, m2, m3, m4, m5 = st.columns(5)
m1.metric("Today's Revenue", f"₹{stats.get('today_revenue', 0):,.2f}")
m2.metric("Total Revenue", f"₹{stats.get('total_revenue', 0):,.2f}")
m3.metric("Today's Orders", stats.get("today_orders", 0))
m4.metric("Pending Orders", stats.get("pending_orders", 0))
m5.metric("Low Stock Alerts", stats.get("low_stock_count", 0))

st.divider()

left_col, right_col = st.columns(2)

with left_col:
    st.subheader("Best-Selling Dishes")
    best_selling = stats.get("best_selling_dishes", [])
    if best_selling:
        st.dataframe(
            [
                {
                    "ID": d.get("id"),
                    "Dish": d.get("name"),
                    "Orders Sold": d.get("orders_sold"),
                    "Price (₹)": d.get("price"),
                }
                for d in best_selling
            ],
            use_container_width=True,
            hide_index=True,
        )
    else:
        st.info("No dish sales recorded yet.")

with right_col:
    st.subheader("Recent Orders (Anonymized)")
    recent = stats.get("recent_transactions", [])
    if recent:
        st.dataframe(
            [
                {
                    "Order ID": t.get("id"),
                    "Total (₹)": t.get("total"),
                    "Status": t.get("status"),
                    "Created At": t.get("created_at"),
                }
                for t in recent
            ],
            use_container_width=True,
            hide_index=True,
        )
    else:
        st.info("No recent orders found.")

if is_admin:
    st.divider()
    st.subheader("Revenue Trends (Admin Analytics)")
    try:
        trends = get_revenue_trends(token)
        if trends:
            st.dataframe(
                [
                    {
                        "Date": row.get("date"),
                        "Revenue (₹)": row.get("revenue"),
                        "Orders": row.get("orders"),
                    }
                    for row in trends
                ],
                use_container_width=True,
                hide_index=True,
            )
            chart_data = {row["date"]: row["revenue"] for row in trends}
            st.bar_chart(chart_data)
        else:
            st.info("No revenue trend data available yet.")
    except ApiError as exc:
        st.error(f"Could not load revenue trends: {exc}")

import streamlit as st
from api_client import ApiError, get_optimizer_summary, run_optimizer
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Optimizer — Le Jardin RMS", page_icon="⚙️", layout="wide")

require_role(STAFF_ROLES)
token = st.session_state["token"]

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Optimization Center")
    st.caption("0/1 Knapsack, LIS trend length, QuickSort margin ranking, Pareto 80/20, and Greedy pricing.")
with col_refresh:
    if st.button("Refresh Summary", use_container_width=True):
        st.rerun()

# 1. Read-only saved summary
st.subheader("Saved Optimization Summary (`GET /api/optimizer/summary`)")
try:
    with st.spinner("Fetching latest saved summary..."):
        summary = get_optimizer_summary(token)
except ApiError as exc:
    st.error(f"Failed to load saved summary: {exc}")
    summary = None

if summary:
    if summary.get("status") == "not_yet_run":
        st.info(summary.get("message", "No saved optimization result exists yet."))
    else:
        ca = summary.get("cost_analysis") or {}
        rep = summary.get("report") or {}
        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Saved Max Profit", f"₹{ca.get('max_profit', 0):,.2f}")
        c2.metric("Potential Revenue", f"₹{ca.get('total_revenue', 0):,.2f}")
        c3.metric("Top Dish", rep.get("top_dish") or "—")
        c4.metric("Top Margin", f"{ca.get('avg_profit_margin', 0):.2f}%")
        if ca.get("suggestions"):
            st.caption(f"Saved note ({ca.get('date_generated')}): {ca.get('suggestions')}")

st.divider()

# 2. Explicit optimization run
st.subheader("Run Optimization (`POST /api/optimizer/run`)")
st.warning(
    "Running the optimizer executes the full algorithm suite on the backend and "
    "persists summary rows into the `cost_analysis` and `reports` database tables. "
    "It is only triggered when you click **Run Optimizer**."
)

use_custom_cap = st.checkbox("Override capacity constraint", value=False)
custom_capacity = None
if use_custom_cap:
    custom_capacity = st.number_input(
        "Capacity Budget (units)", min_value=1, max_value=2000, value=500, step=50
    )

if st.button("Run Optimizer", type="primary"):
    try:
        with st.spinner("Executing optimization algorithms..."):
            result = run_optimizer(
                token, capacity=int(custom_capacity) if custom_capacity else None
            )
        st.session_state["last_optimizer_run"] = result
    except ApiError as exc:
        st.error(f"Optimizer failed: {exc}")

result = st.session_state.get("last_optimizer_run")
if result:
    if "error" in result:
        st.error(result["error"])
    else:
        st.success("Optimization run completed.")

        m1, m2, m3, m4 = st.columns(4)
        m1.metric("Knapsack Max Profit", f"₹{result.get('max_estimated_profit', 0):,.2f}")
        m2.metric("Capacity Analyzed", f"{result.get('capacity_analyzed', 0)} units")
        m3.metric("Total Available Stock", f"{result.get('total_available_stock', 0)} units")
        m4.metric("LIS Growth Streak", f"{result.get('trending_growth_streak_lis', 0)} dishes")

        t1, t2, t3, t4 = st.tabs(
            ["0/1 Knapsack Selection", "QuickSort Margin Ranking", "Pareto 80/20", "Pricing & Stock Alerts"]
        )

        with t1:
            selected = result.get("selected_dishes", [])
            rejected = result.get("rejected_dishes", [])
            st.markdown(f"**Selected Dishes ({len(selected)})**")
            if selected:
                st.dataframe(
                    [
                        {
                            "Dish": d.get("name"),
                            "Price (₹)": d.get("price"),
                            "Cost (₹)": d.get("cost"),
                            "Profit (₹)": d.get("profit"),
                            "Weight": d.get("weight"),
                        }
                        for d in selected
                    ],
                    use_container_width=True,
                    hide_index=True,
                )
            st.markdown(f"**Rejected Dishes ({len(rejected)})**")
            if rejected:
                st.dataframe(
                    [
                        {
                            "Dish": d.get("name"),
                            "Price (₹)": d.get("price"),
                            "Profit (₹)": d.get("profit"),
                            "Weight": d.get("weight"),
                        }
                        for d in rejected
                    ],
                    use_container_width=True,
                    hide_index=True,
                )
            else:
                st.info("All available dishes fit within the analyzed capacity.")

        with t2:
            ranking = result.get("profit_margin_ranking_quicksort", [])
            if ranking:
                st.dataframe(
                    [
                        {
                            "Dish": r.get("name"),
                            "Margin (%)": r.get("margin_pct"),
                            "Price (₹)": r.get("price"),
                            "Profit (₹)": r.get("profit"),
                        }
                        for r in ranking
                    ],
                    use_container_width=True,
                    hide_index=True,
                )

        with t3:
            pareto = result.get("pareto_top_80_percent", [])
            if pareto:
                st.dataframe(
                    [
                        {
                            "Dish": p.get("name"),
                            "Orders Sold": p.get("orders_sold"),
                            "Share (%)": p.get("share_pct"),
                            "Cumulative (%)": p.get("cumulative_pct"),
                        }
                        for p in pareto
                    ],
                    use_container_width=True,
                    hide_index=True,
                )
            else:
                st.info("No sales data available for Pareto analysis.")

        with t4:
            st.markdown("**Greedy Pricing Suggestions**")
            pricing = result.get("pricing_suggestions", [])
            if pricing:
                st.dataframe(pricing, use_container_width=True, hide_index=True)
            else:
                st.info("No pricing suggestions.")

            st.markdown("**Discount Suggestions**")
            discounts = result.get("discount_suggestions", [])
            if discounts:
                st.dataframe(discounts, use_container_width=True, hide_index=True)
            else:
                st.info("No discount suggestions.")

            st.markdown("**Low Stock Alerts**")
            alerts = result.get("low_stock_alerts", [])
            if alerts:
                st.dataframe(alerts, use_container_width=True, hide_index=True)
            else:
                st.success("All ingredients are above minimum thresholds.")

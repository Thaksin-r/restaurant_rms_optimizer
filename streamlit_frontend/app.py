import streamlit as st
from api_client import ApiError, get_api_base_url, get_health, login
from auth import (
    STAFF_ROLES,
    apply_restaurant_theme,
    clear_session,
    render_sidebar,
    validate_session_user,
)

st.set_page_config(
    page_title="Le Jardin RMS — Standalone Streamlit Edition",
    page_icon="🍽️",
    layout="wide",
)

apply_restaurant_theme()
user = validate_session_user()
render_sidebar(user)

st.title("Le Jardin RMS — Operations & Analytics")
st.caption(f"Connected FastAPI Backend: `{get_api_base_url()}`")

# Backend connectivity status
try:
    health = get_health()
    st.success(f"Backend Status: {health.get('status', 'ok').upper()} (v{health.get('version', '?')})")
except ApiError as exc:
    st.error(f"Backend Unavailable: {exc}")

if user:
    role = user.get("role")
    st.info(f"Signed in as **{user.get('username')}** with role `{role}`.")

    if role in STAFF_ROLES:
        st.markdown(
            """
            ### Available Operations
            Use the sidebar to navigate:
            - **Dashboard & Analytics**: Live KPIs, top-selling dishes, and revenue trends (Admin).
            - **Menu Management**: Create and update dishes; Admin can also create categories and delete dishes.
            - **Inventory & Stock**: Create/edit ingredients and adjust stock levels safely.
            - **Recipe Management**: Link dishes to required ingredient quantities.
            - **Order Management**: Inspect active tickets and advance kitchen order statuses.
            - **Optimization Center**: View saved summaries and run 0/1 Knapsack, LIS, QuickSort, and Pareto analysis on demand.
            - **Customer Menu**: Public menu preview.
            """
        )
    else:
        st.warning(
            "You are signed in with a `customer` account. Management, inventory, and order pages are restricted to staff. "
            "Use **Customer Menu (Public)** in the sidebar to browse available dishes."
        )
else:
    col_login, col_guest = st.columns([1.2, 1])

    with col_login:
        st.subheader("Staff Sign In")
        st.caption("Sign in with an `admin` or `shopkeeper` account to access management tools.")
        with st.form("login_form"):
            username = st.text_input("Username or Email")
            password = st.text_input("Password", type="password")
            submitted = st.form_submit_button("Sign In", type="primary")

        if submitted:
            if not username.strip() or not password:
                st.error("Username and password are required.")
            else:
                try:
                    with st.spinner("Authenticating..."):
                        res = login(username.strip(), password)
                    st.session_state["token"] = res["access_token"]
                    st.session_state["user"] = {
                        "id": res["user_id"],
                        "username": res["username"],
                        "email": res["email"],
                        "role": res["role"],
                        "customer_id": res.get("customer_id"),
                    }
                    st.rerun()
                except ApiError as exc:
                    st.error(f"Sign in failed: {exc}")

    with col_guest:
        st.subheader("Guest / Customer Access")
        st.markdown(
            """
            Customers do not need to sign in to browse the public dining menu.

            Open **Customer Menu (Public)** from the sidebar to view categories, prices, and dish availability.
            """
        )
        st.page_link("pages/7_Customer_Menu.py", label="Browse Public Menu →", icon="📖")

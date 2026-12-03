from typing import Dict, Optional, Sequence
import streamlit as st
from api_client import ApiError, get_api_base_url, get_current_user


STAFF_ROLES = ("admin", "shopkeeper")


def apply_restaurant_theme() -> None:
    """Inject restrained hospitality styling: dark forest-green sidebar and warm ivory canvas."""
    st.markdown(
        """
        <style>
        /* Dark forest-green sidebar */
        section[data-testid="stSidebar"] {
            background-color: #1B382B;
            color: #FDFBF7;
        }
        section[data-testid="stSidebar"] * {
            color: #FDFBF7;
        }
        section[data-testid="stSidebar"] a:hover {
            background-color: rgba(253, 251, 247, 0.10);
            border-radius: 6px;
        }
        section[data-testid="stSidebar"] button {
            background-color: #264A39 !important;
            border: 1px solid rgba(253, 251, 247, 0.25) !important;
            color: #FDFBF7 !important;
        }
        /* Subtle metric card styling */
        div[data-testid="stMetric"] {
            background-color: #FFFFFF;
            border: 1px solid #E6E2D8;
            padding: 14px 16px;
            border-radius: 10px;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def clear_session() -> None:
    st.session_state.pop("token", None)
    st.session_state.pop("user", None)
    st.session_state.pop("last_optimizer_run", None)


def validate_session_user() -> Optional[Dict]:
    """Validate stored JWT against GET /api/auth/me; return user dict or None."""
    token = st.session_state.get("token")
    if not token:
        return None
    try:
        user = get_current_user(token)
        st.session_state["user"] = user
        return user
    except ApiError:
        clear_session()
        return None


def render_sidebar(user: Optional[Dict]) -> None:
    """Render role-appropriate navigation in the sidebar."""
    with st.sidebar:
        st.markdown("## Le Jardin RMS")
        st.caption(f"Backend: `{get_api_base_url()}`")
        st.divider()

        st.page_link("app.py", label="Home / Sign In", icon="🏠")

        role = user.get("role") if user else None

        if role in STAFF_ROLES:
            st.page_link("pages/1_Dashboard.py", label="Dashboard & Analytics", icon="📊")
            st.page_link("pages/2_Menu_Management.py", label="Menu Management", icon="🍽️")
            st.page_link("pages/3_Inventory.py", label="Inventory & Stock", icon="📦")
            st.page_link("pages/4_Recipe_Management.py", label="Recipe Management", icon="🧑‍🍳")
            st.page_link("pages/5_Order_Management.py", label="Order Management", icon="🧾")
            st.page_link("pages/6_Optimizer.py", label="Optimization Center", icon="⚙️")

        st.page_link("pages/7_Customer_Menu.py", label="Customer Menu (Public)", icon="📖")

        st.divider()
        if user:
            st.caption(f"Signed in: **{user.get('username')}**")
            st.caption(f"Role: `{role}`")
            if st.button("Sign Out", use_container_width=True, key="sidebar_logout"):
                clear_session()
                st.rerun()
        else:
            st.caption("Browsing as Guest")


def require_role(allowed_roles: Sequence[str]) -> Dict:
    """Enforce session validation and role authorization on protected pages."""
    apply_restaurant_theme()
    user = validate_session_user()
    render_sidebar(user)

    if not user:
        st.warning("Authentication required. Please sign in on the Home page.")
        st.stop()

    if user.get("role") not in allowed_roles:
        st.error(
            f"Access denied for role `{user.get('role')}`. "
            f"This page requires: {', '.join(allowed_roles)}."
        )
        st.stop()

    return user

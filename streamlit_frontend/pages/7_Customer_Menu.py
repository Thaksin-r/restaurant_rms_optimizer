import streamlit as st
from api_client import ApiError, get_categories, get_menu_items
from auth import apply_restaurant_theme, render_sidebar, validate_session_user

st.set_page_config(page_title="Customer Menu — Le Jardin RMS", page_icon="📖", layout="wide")

apply_restaurant_theme()
user = validate_session_user()
render_sidebar(user)

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Le Jardin Dining Menu")
    st.caption("Public menu catalog.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

st.info(
    "Online order placement is currently disabled in this standalone frontend until "
    "authenticated customer order ownership and cancellation stock restoration are implemented on the backend."
)

try:
    with st.spinner("Loading menu..."):
        categories = get_categories()
        items = get_menu_items(available_only=True)
except ApiError as exc:
    st.error(f"Could not load dining menu: {exc}")
    st.stop()

cat_names = ["All Categories"] + [c["name"] for c in categories]
c_filter, c_search = st.columns([1.5, 2])
selected_cat = c_filter.selectbox("Category", cat_names)
search_query = c_search.text_input("Search Dishes", placeholder="Type a dish name...")

filtered = [
    it
    for it in items
    if (selected_cat == "All Categories" or it.get("category_name") == selected_cat)
    and (not search_query.strip() or search_query.strip().lower() in it.get("name", "").lower())
]

if not filtered:
    st.info("No available dishes match your search.")
else:
    st.dataframe(
        [
            {
                "Dish": it.get("name"),
                "Category": it.get("category_name") or "Uncategorized",
                "Price (₹)": it.get("price"),
                "Prep Time (min)": it.get("prep_time"),
            }
            for it in filtered
        ],
        use_container_width=True,
        hide_index=True,
    )

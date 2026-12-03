import streamlit as st
from api_client import (
    ApiError,
    delete_recipe_link,
    get_ingredients,
    get_menu_items,
    get_recipes,
    save_recipe_link,
)
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Recipe Management — Le Jardin RMS", page_icon="🧑‍🍳", layout="wide")

user = require_role(STAFF_ROLES)
token = st.session_state["token"]
is_admin = user.get("role") == "admin"

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Recipe Management")
    st.caption("Map menu dishes to required ingredient quantities.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

try:
    with st.spinner("Loading recipes, dishes, and ingredients..."):
        recipes = get_recipes(token)
        menu_items = get_menu_items()
        ingredients = get_ingredients(token)
except ApiError as exc:
    st.error(f"Failed to load recipe data: {exc}")
    st.stop()

st.subheader(f"Active Recipe Mappings ({len(recipes)})")
if recipes:
    st.dataframe(
        [
            {
                "Recipe ID": r.get("id"),
                "Dish": r.get("dish_name"),
                "Ingredient": r.get("ingredient_name"),
                "Qty Needed": r.get("qty_needed"),
                "Unit": r.get("unit"),
            }
            for r in recipes
        ],
        use_container_width=True,
        hide_index=True,
    )
else:
    st.info("No recipe mappings found.")

st.divider()

tab_save, tab_del = st.tabs(
    [
        "Add / Update Mapping",
        "Delete Mapping (Admin)" if is_admin else "Delete Mapping (Restricted)",
    ]
)

with tab_save:
    if not menu_items or not ingredients:
        st.warning("Both menu items and ingredients must exist before creating recipe mappings.")
    else:
        dish_map = {f"#{m['id']} — {m['name']}": m["id"] for m in menu_items}
        ing_map = {f"#{i['id']} — {i['name']} ({i['unit']})": i["id"] for i in ingredients}

        with st.form("recipe_link_form"):
            dish_choice = st.selectbox("Menu Item *", list(dish_map.keys()))
            ing_choice = st.selectbox("Ingredient *", list(ing_map.keys()))
            qty_needed = st.number_input("Quantity Needed per Serving *", min_value=0.001, value=0.250, step=0.050, format="%.3f")
            submitted = st.form_submit_button("Save Recipe Link", type="primary")

        if submitted:
            if qty_needed <= 0:
                st.error("Quantity needed must be greater than 0.")
            else:
                try:
                    with st.spinner("Saving recipe mapping..."):
                        res = save_recipe_link(
                            token,
                            menu_item_id=dish_map[dish_choice],
                            ingredient_id=ing_map[ing_choice],
                            qty_needed=float(qty_needed),
                        )
                    st.success(res.get("message", "Recipe link saved."))
                except ApiError as exc:
                    st.error(f"Failed to save recipe mapping: {exc}")

with tab_del:
    if not is_admin:
        st.warning("Deleting recipe mappings is restricted to `admin` accounts.")
    elif not recipes:
        st.info("No recipe mappings to delete.")
    else:
        rec_map = {
            f"#{r['id']} — {r['dish_name']} → {r['ingredient_name']} ({r['qty_needed']} {r['unit']})": r
            for r in recipes
        }
        rec_choice = st.selectbox("Select Recipe Mapping to Delete", list(rec_map.keys()))
        rt = rec_map[rec_choice]
        confirm_del = st.checkbox(f"Confirm deletion of Recipe ID #{rt['id']}")
        if st.button("Delete Recipe Mapping", type="primary", disabled=not confirm_del):
            try:
                with st.spinner("Deleting recipe mapping..."):
                    delete_recipe_link(token, rt["id"])
                st.success(f"Deleted recipe mapping #{rt['id']}.")
            except ApiError as exc:
                st.error(f"Failed to delete recipe mapping: {exc}")

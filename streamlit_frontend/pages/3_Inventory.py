import streamlit as st
from api_client import (
    ApiError,
    adjust_ingredient_stock,
    create_ingredient,
    delete_ingredient,
    get_ingredients,
    update_ingredient,
)
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Inventory — Le Jardin RMS", page_icon="📦", layout="wide")

user = require_role(STAFF_ROLES)
token = st.session_state["token"]
is_admin = user.get("role") == "admin"

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Inventory & Ingredient Stock")
    st.caption("Track stock thresholds, add/edit ingredients, and adjust inventory safely.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

try:
    with st.spinner("Loading ingredients..."):
        ingredients = get_ingredients(token)
except ApiError as exc:
    st.error(f"Failed to load ingredients: {exc}")
    st.stop()

low_count = sum(1 for i in ingredients if i.get("status") in ("LOW", "CRITICAL"))
c1, c2 = st.columns(2)
c1.metric("Total Ingredients", len(ingredients))
c2.metric("Low / Critical Stock", low_count)

if ingredients:
    st.dataframe(
        [
            {
                "ID": ing.get("id"),
                "Name": ing.get("name"),
                "Stock": ing.get("stock"),
                "Unit": ing.get("unit"),
                "Min Required": ing.get("min_required"),
                "Max Capacity": ing.get("max_capacity"),
                "Cost / Unit (₹)": ing.get("cost_price"),
                "Status": ing.get("status"),
            }
            for ing in ingredients
        ],
        use_container_width=True,
        hide_index=True,
    )
else:
    st.info("No ingredients recorded.")

st.divider()

tab_adjust, tab_add, tab_edit, tab_del = st.tabs(
    [
        "Adjust Stock",
        "Add Ingredient",
        "Edit Ingredient",
        "Delete Ingredient (Admin)" if is_admin else "Delete (Restricted)",
    ]
)

with tab_adjust:
    if not ingredients:
        st.info("No ingredients available.")
    else:
        ing_map = {f"#{i['id']} — {i['name']} ({i['stock']} {i['unit']})": i for i in ingredients}
        sel_label = st.selectbox("Select Ingredient", list(ing_map.keys()), key="adj_ing_sel")
        target = ing_map[sel_label]
        cur_stock = float(target.get("stock") or 0)
        max_cap = float(target.get("max_capacity") or 100)

        action_mode = st.radio(
            "Adjustment Mode",
            ["adjust", "set"],
            format_func=lambda x: "Add / Subtract Delta" if x == "adjust" else "Set Exact Stock",
            horizontal=True,
        )
        amount = st.number_input(
            f"Amount ({target['unit']})",
            value=0.0,
            step=1.0,
            format="%.3f",
        )
        projected = (cur_stock + amount) if action_mode == "adjust" else amount
        st.caption(f"Current: `{cur_stock} {target['unit']}` → Projected: `{projected:.3f} {target['unit']}` (Max capacity: `{max_cap}`)")

        if projected < 0:
            st.error("Resulting stock cannot be negative.")
        if projected > max_cap:
            st.warning(f"Backend caps stock at max capacity ({max_cap} {target['unit']}).")

        confirm_adj = st.checkbox("Confirm stock adjustment", key="confirm_stock_adj")
        if st.button(
            "Apply Stock Adjustment",
            type="primary",
            disabled=(not confirm_adj or projected < 0),
        ):
            try:
                with st.spinner("Updating stock..."):
                    res = adjust_ingredient_stock(token, target["id"], float(amount), action=action_mode)
                st.success(f"Updated `{res['name']}` stock to `{res['stock']} {res['unit']}`.")
            except ApiError as exc:
                st.error(f"Stock adjustment failed: {exc}")

with tab_add:
    with st.form("add_ing_form"):
        name = st.text_input("Ingredient Name *")
        unit = st.text_input("Unit (e.g., kg, ltr, pcs) *")
        a1, a2, a3, a4 = st.columns(4)
        stock = a1.number_input("Initial Stock", min_value=0.0, value=0.0, step=1.0)
        min_req = a2.number_input("Min Required", min_value=0.0, value=1.0, step=1.0)
        max_cap = a3.number_input("Max Capacity", min_value=0.1, value=100.0, step=5.0)
        cost = a4.number_input("Cost / Unit (₹)", min_value=0.0, value=0.0, step=5.0)
        add_sub = st.form_submit_button("Create Ingredient", type="primary")

    if add_sub:
        if not name.strip() or not unit.strip():
            st.error("Ingredient name and unit are required.")
        elif max_cap < min_req:
            st.error("Max capacity cannot be less than minimum required.")
        else:
            payload = {
                "name": name.strip(),
                "unit": unit.strip(),
                "stock": float(stock),
                "min_required": float(min_req),
                "max_capacity": float(max_cap),
                "cost_price": float(cost),
            }
            try:
                with st.spinner("Creating ingredient..."):
                    created = create_ingredient(token, payload)
                st.success(f"Created ingredient `{created['name']}`.")
            except ApiError as exc:
                st.error(f"Failed to create ingredient: {exc}")

with tab_edit:
    if not ingredients:
        st.info("No ingredients to edit.")
    else:
        edit_map = {f"#{i['id']} — {i['name']}": i for i in ingredients}
        edit_sel = st.selectbox("Select Ingredient to Edit", list(edit_map.keys()), key="edit_ing_sel")
        et = edit_map[edit_sel]

        with st.form("edit_ing_form"):
            ename = st.text_input("Name *", value=et["name"])
            eunit = st.text_input("Unit *", value=et["unit"])
            e1, e2, e3, e4 = st.columns(4)
            estock = e1.number_input("Stock", min_value=0.0, value=float(et["stock"]), step=1.0)
            emin = e2.number_input("Min Required", min_value=0.0, value=float(et["min_required"]), step=1.0)
            emax = e3.number_input("Max Capacity", min_value=0.1, value=float(et["max_capacity"]), step=5.0)
            ecost = e4.number_input("Cost / Unit (₹)", min_value=0.0, value=float(et["cost_price"]), step=5.0)
            esub = st.form_submit_button("Save Ingredient", type="primary")

        if esub:
            if not ename.strip() or not eunit.strip():
                st.error("Name and unit are required.")
            else:
                payload = {
                    "name": ename.strip(),
                    "unit": eunit.strip(),
                    "stock": float(estock),
                    "min_required": float(emin),
                    "max_capacity": float(emax),
                    "cost_price": float(ecost),
                }
                try:
                    with st.spinner("Updating ingredient..."):
                        updated = update_ingredient(token, et["id"], payload)
                    st.success(f"Updated `{updated['name']}`.")
                except ApiError as exc:
                    st.error(f"Failed to update ingredient: {exc}")

with tab_del:
    if not is_admin:
        st.warning("Deleting ingredients is restricted to `admin` accounts.")
    elif not ingredients:
        st.info("No ingredients available.")
    else:
        del_map = {f"#{i['id']} — {i['name']}": i for i in ingredients}
        del_sel = st.selectbox("Select Ingredient to Delete", list(del_map.keys()), key="del_ing_sel")
        dt = del_map[del_sel]
        confirm_del = st.checkbox(f"Confirm permanent deletion of '{dt['name']}' (ID #{dt['id']})")
        if st.button("Delete Ingredient", type="primary", disabled=not confirm_del):
            try:
                with st.spinner("Deleting ingredient..."):
                    delete_ingredient(token, dt["id"])
                st.success(f"Deleted `{dt['name']}`.")
            except ApiError as exc:
                st.error(f"Failed to delete ingredient: {exc}")

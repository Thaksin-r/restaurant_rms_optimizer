import streamlit as st
from api_client import (
    ApiError,
    create_category,
    create_menu_item,
    delete_menu_item,
    get_categories,
    get_menu_items,
    update_menu_item,
)
from auth import STAFF_ROLES, require_role

st.set_page_config(page_title="Menu Management — Le Jardin RMS", page_icon="🍽️", layout="wide")

user = require_role(STAFF_ROLES)
token = st.session_state["token"]
is_admin = user.get("role") == "admin"

col_title, col_refresh = st.columns([5, 1])
with col_title:
    st.title("Menu Management")
    st.caption("Manage menu items and categories.")
with col_refresh:
    if st.button("Refresh", use_container_width=True):
        st.rerun()

try:
    with st.spinner("Loading menu catalog..."):
        categories = get_categories()
        items = get_menu_items()
except ApiError as exc:
    st.error(f"Failed to load menu data: {exc}")
    st.stop()

cat_id_to_name = {c["id"]: c["name"] for c in categories}
cat_name_to_id = {c["name"]: c["id"] for c in categories}

# Filter & List
st.subheader(f"Menu Items ({len(items)})")
filter_options = ["All Categories"] + [c["name"] for c in categories]
selected_filter = st.selectbox("Filter by Category", filter_options)

filtered_items = [
    it
    for it in items
    if selected_filter == "All Categories"
    or it.get("category_name") == selected_filter
]

if filtered_items:
    st.dataframe(
        [
            {
                "ID": it.get("id"),
                "Name": it.get("name"),
                "Category": it.get("category_name") or "Uncategorized",
                "Price (₹)": it.get("price"),
                "Est. Cost (₹)": it.get("cost_price"),
                "Prep (min)": it.get("prep_time"),
                "Available": "Yes" if it.get("is_available") else "No",
            }
            for it in filtered_items
        ],
        use_container_width=True,
        hide_index=True,
    )
else:
    st.info("No menu items match the selected filter.")

st.divider()

tab_add, tab_edit, tab_cat, tab_del = st.tabs(
    [
        "Add Dish",
        "Edit Dish",
        "Categories (Admin)" if is_admin else "Categories (View)",
        "Delete Dish (Admin)" if is_admin else "Delete Dish (Restricted)",
    ]
)

with tab_add:
    with st.form("add_dish_form"):
        name = st.text_input("Dish Name *")
        c1, c2, c3 = st.columns(3)
        price = c1.number_input("Selling Price (₹) *", min_value=0.01, value=100.0, step=5.0)
        cost_price = c2.number_input("Cost Price (₹)", min_value=0.0, value=0.0, step=5.0)
        prep_time = c3.number_input("Prep Time (mins)", min_value=1, value=15, step=1)
        cat_choices = ["None"] + list(cat_name_to_id.keys())
        cat_choice = st.selectbox("Category", cat_choices)
        image_url = st.text_input("Image URL (optional)")
        is_available = st.checkbox("Available for ordering", value=True)
        add_submitted = st.form_submit_button("Create Dish", type="primary")

    if add_submitted:
        if not name.strip():
            st.error("Dish name is required.")
        elif price <= 0:
            st.error("Price must be greater than 0.")
        else:
            payload = {
                "name": name.strip(),
                "price": float(price),
                "cost_price": float(cost_price),
                "prep_time": int(prep_time),
                "category_id": cat_name_to_id.get(cat_choice) if cat_choice != "None" else None,
                "image_url": image_url.strip() or None,
                "is_available": is_available,
            }
            try:
                with st.spinner("Creating dish..."):
                    created = create_menu_item(token, payload)
                st.success(f"Created dish `{created['name']}` (ID #{created['id']}).")
            except ApiError as exc:
                st.error(f"Failed to create dish: {exc}")

with tab_edit:
    if not items:
        st.info("No dishes available to edit.")
    else:
        item_labels = {f"#{it['id']} — {it['name']}": it for it in items}
        chosen_label = st.selectbox("Select Dish to Edit", list(item_labels.keys()))
        target = item_labels[chosen_label]

        with st.form("edit_dish_form"):
            edit_name = st.text_input("Dish Name *", value=target["name"])
            c1, c2, c3 = st.columns(3)
            edit_price = c1.number_input(
                "Selling Price (₹) *", min_value=0.01, value=float(target["price"]), step=5.0
            )
            edit_cost = c2.number_input(
                "Cost Price (₹)", min_value=0.0, value=float(target.get("cost_price") or 0), step=5.0
            )
            edit_prep = c3.number_input(
                "Prep Time (mins)", min_value=1, value=int(target.get("prep_time") or 15), step=1
            )

            cat_choices = ["None"] + list(cat_name_to_id.keys())
            current_cat_name = cat_id_to_name.get(target.get("category_id"), "None")
            default_idx = cat_choices.index(current_cat_name) if current_cat_name in cat_choices else 0
            edit_cat = st.selectbox("Category", cat_choices, index=default_idx)
            edit_img = st.text_input("Image URL (optional)", value=target.get("image_url") or "")
            edit_avail = st.checkbox("Available", value=bool(target.get("is_available", True)))
            edit_submitted = st.form_submit_button("Save Changes", type="primary")

        if edit_submitted:
            if not edit_name.strip():
                st.error("Dish name cannot be empty.")
            elif edit_price <= 0:
                st.error("Price must be greater than 0.")
            else:
                payload = {
                    "name": edit_name.strip(),
                    "price": float(edit_price),
                    "cost_price": float(edit_cost),
                    "prep_time": int(edit_prep),
                    "category_id": cat_name_to_id.get(edit_cat) if edit_cat != "None" else None,
                    "image_url": edit_img.strip() or None,
                    "is_available": edit_avail,
                }
                try:
                    with st.spinner("Updating dish..."):
                        updated = update_menu_item(token, target["id"], payload)
                    st.success(f"Updated `{updated['name']}`.")
                except ApiError as exc:
                    st.error(f"Failed to update dish: {exc}")

with tab_cat:
    st.dataframe(
        [
            {"ID": c["id"], "Name": c["name"], "Description": c.get("description") or "—"}
            for c in categories
        ],
        use_container_width=True,
        hide_index=True,
    )
    if is_admin:
        with st.form("add_category_form"):
            cat_name = st.text_input("New Category Name *")
            cat_desc = st.text_input("Description (optional)")
            cat_submitted = st.form_submit_button("Create Category", type="primary")
        if cat_submitted:
            if not cat_name.strip():
                st.error("Category name is required.")
            else:
                try:
                    created_cat = create_category(token, cat_name.strip(), cat_desc.strip() or None)
                    st.success(f"Category `{created_cat['name']}` created.")
                except ApiError as exc:
                    st.error(f"Failed to create category: {exc}")
    else:
        st.info("Only `admin` accounts can create new categories.")

with tab_del:
    if not is_admin:
        st.warning("Deleting menu items is restricted to `admin` accounts.")
    elif not items:
        st.info("No menu items to delete.")
    else:
        del_labels = {f"#{it['id']} — {it['name']}": it for it in items}
        del_choice = st.selectbox("Select Dish to Delete", list(del_labels.keys()), key="del_dish_select")
        del_target = del_labels[del_choice]
        confirm_del = st.checkbox(
            f"Confirm permanent deletion of '{del_target['name']}' (ID #{del_target['id']})"
        )
        if st.button("Delete Dish", type="primary", disabled=not confirm_del):
            try:
                with st.spinner("Deleting dish..."):
                    delete_menu_item(token, del_target["id"])
                st.success(f"Deleted `{del_target['name']}`.")
            except ApiError as exc:
                st.error(f"Failed to delete dish: {exc}")

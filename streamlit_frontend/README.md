# Le Jardin RMS — Standalone Streamlit Frontend

This is a separate, portable Streamlit frontend for the **Restaurant Management System (RMS)**.

> **Important:** This project is a frontend client only. It requires the existing **FastAPI backend** and **MySQL database** to be running and accessible over HTTP. It is not a standalone replacement for the backend.

---

## Features & Role Permissions

| Role | Access |
|---|---|
| **Admin** | Full Dashboard & Revenue Trends, Menu CRUD + Category Creation + Dish Deletion, Inventory CRUD + Stock Adjustment + Ingredient Deletion, Recipe Mapping + Deletion, Order Status Management, Optimization Center. |
| **Shopkeeper** | Operational Dashboard, Menu Item Create/Edit, Inventory Create/Edit + Stock Adjustment, Recipe Add/Update, Order Status Management, Optimization Center. |
| **Customer / Guest** | Public Menu browsing (`Customer Menu`) only. Ordering is disabled until backend customer ownership and cancellation stock restoration are implemented. |

---

## Setup & Run Instructions (Windows PowerShell)

1. **Extract the folder** (if zipped) to a location such as `E:\RMS_Streamlit_Standalone`.
2. **Open a PowerShell terminal inside the folder**:
   ```powershell
   cd E:\RMS_Streamlit_Standalone
   ```
3. **Create a Python virtual environment**:
   ```powershell
   python -m venv .venv
   ```
4. **Activate the virtual environment**:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```
5. **Install dependencies**:
   ```powershell
   pip install -r requirements.txt
   ```
6. **Configure `RMS_API_URL` if required**:
   - By default, the app connects to `http://127.0.0.1:8000`.
   - To use a different backend URL (for example, on another computer on your network), copy `.env.example` to `.env` or set the environment variable in PowerShell:
     ```powershell
     $env:RMS_API_URL = "http://<backend-host-ip>:8000"
     ```
7. **Start the existing FastAPI backend separately** (from your backend project directory, with MySQL running).
8. **Run the Streamlit application**:
   ```powershell
   streamlit run app.py
   ```

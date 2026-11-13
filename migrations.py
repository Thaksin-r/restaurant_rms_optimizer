import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

def run_migrations():
    conn = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "thaksin"),
        database=os.getenv("DB_NAME", "restaurant_rms")
    )
    cur = conn.cursor()

    print("Running database migrations...")

    # 1. Update orders status ENUM to support full lifecycle
    cur.execute("""
        ALTER TABLE orders 
        MODIFY COLUMN status ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'open', 'closed') 
        DEFAULT 'pending'
    """)
    print("✅ orders.status ENUM updated to include full modern lifecycle.")

    # 2. Add users table for authentication if not exists
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) NOT NULL UNIQUE,
            email VARCHAR(150) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            role ENUM('admin', 'customer') DEFAULT 'customer',
            customer_id INT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
    """)
    print("✅ users table created/verified.")

    # 3. Add image_url to menu_items if not present
    cur.execute("SHOW COLUMNS FROM menu_items LIKE 'image_url'")
    if not cur.fetchone():
        cur.execute("ALTER TABLE menu_items ADD COLUMN image_url VARCHAR(500) NULL AFTER prep_time")
        print("✅ Added image_url column to menu_items.")
    else:
        print("ℹ️ image_url column already exists.")

    conn.commit()
    cur.close()
    conn.close()
    print("🎉 All migrations completed successfully.")

if __name__ == "__main__":
    run_migrations()


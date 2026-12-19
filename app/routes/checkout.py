import sqlite3
from datetime import datetime
from pathlib import Path

DB_PATH = Path("data/sample.db")


def create_order(user_id: int, product_id: int, quantity: int) -> dict:
    """Creates a new order record in the orders table."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    row = cursor.execute(
        "SELECT price FROM products WHERE product_id = ?",
        (product_id,),
    ).fetchone()
    if not row:
        conn.close()
        raise ValueError(f"Product {product_id} not found")

    total_amount = round(row[0] * quantity, 2)
    order_date = datetime.now().strftime("%Y-%m-%d")

    cursor.execute(
        """
        INSERT INTO orders (user_id, product_id, quantity, total_amount, status, order_date)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (user_id, product_id, quantity, total_amount, "pending", order_date),
    )
    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {"order_id": order_id, "total_amount": total_amount, "status": "pending"}
import sqlite3
from datetime import datetime
from pathlib import Path

DB_PATH = Path("data/sample.db")
VALID_DISCOUNTS = {"SAVE10": 0.10, "WELCOME20": 0.20}


def create_order(
    user_id: int,
    product_id: int,
    quantity: int,
    discount_code: str | None = None,
) -> dict:
    """Creates a new order record with optional promo discount support."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    row = cursor.execute(
        "SELECT price FROM products WHERE product_id = ?",
        (product_id,),
    ).fetchone()
    if not row:
        conn.close()
        raise ValueError(f"Product {product_id} not found")

    discount_rate = VALID_DISCOUNTS.get((discount_code or "").upper(), 0.0)
    total_amount = round(row[0] * quantity * (1 - discount_rate), 2)
    order_date = datetime.now().strftime("%Y-%m-%d")

    cursor.execute(
        """
        INSERT INTO orders (
            user_id, product_id, quantity, total_amount, status, order_date, discount_code
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (user_id, product_id, quantity, total_amount, "pending", order_date, discount_code),
    )
    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {
        "order_id": order_id,
        "total_amount": total_amount,
        "discount_code": discount_code,
        "status": "pending",
    }
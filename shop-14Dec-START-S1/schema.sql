-- =====================================================================
-- schema.sql – the TABLES of the online shop (DDL)
-- ---------------------------------------------------------------------
-- 14 Dec, Session 1. db.js will run this file every time the server starts.
-- IF NOT EXISTS = each table is only created the first time.
--
-- The ERD:   customers 1 ──< orders 1 ──< order_items >── 1 products
-- =====================================================================

-- The table you already have (it was inside db.js):
CREATE TABLE IF NOT EXISTS products (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name     TEXT    NOT NULL,
  price    REAL    NOT NULL,
  category TEXT    NOT NULL,
  stock    INTEGER NOT NULL DEFAULT 0
);

-- TODO (Build it, step 2): customers – id, name, email (email must be UNIQUE)

-- TODO (Build it, step 2): orders – id, customer_id, order_date
--      customer_id is a FOREIGN KEY that REFERENCES customers(id)
--      order_date can have DEFAULT (date('now'))

-- TODO (Build it, step 2): order_items – id, order_id, product_id, quantity, price
--      2 FOREIGN KEYs: order_id -> orders(id), product_id -> products(id)
--      quantity must be more than 0: CHECK (quantity > 0)
--      price = the price PAID (the product's price may change later)

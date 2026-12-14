// =====================================================================
// db.js – the DATABASE file of our online shop
// ---------------------------------------------------------------------
//   1. Opens (or creates) the database file shop.db
//   2. Creates the products table, only if it does not exist yet
//   3. Adds 4 starter products, only if the table is EMPTY   (NEW in Week 6)
//   4. Shares db with other files using module.exports      (NEW in Week 6)
// Other files load it with:  require('./db')  or, from routes/:  require('../db')
// =====================================================================

// Load the better-sqlite3 library (installed with: npm install better-sqlite3).
const Database = require('better-sqlite3');

// Load Node's built-in "path" module (builds file paths that work on every computer).
const path = require('path');
const fs = require('fs');

// Open shop.db in the same folder as this file (__dirname).
// If shop.db does not exist yet, SQLite creates it.
const db = new Database(path.join(__dirname, 'shop.db'));

// Check every FOREIGN KEY (better-sqlite3 does this already, but it makes the rule clear). 
db.pragma('foreign_keys = ON'); 
 
// Run every CREATE TABLE in schema.sql. 
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')); 

// ---------------------------------------------------------------------
// NEW: starter data
// ---------------------------------------------------------------------

// Count the rows. .get() gives back ONE row: { total: 0 }
// const { total } = ... takes the "total" value out of it (destructuring).
const { total } = db
  .prepare('SELECT COUNT(*) AS total FROM products')
  .get();

// Add starter products ONLY when the table is empty.
// Without this check, every restart would add the same products again.
// (Already have 1 test product? Then total is 1 and nothing is added:
//  delete shop.db once, and it is made again with the 4 starter products.)
if (total === 0) {
  // One INSERT we reuse 4 times. Each ? is filled by .run(), IN ORDER:
  // 1st ? = name, 2nd ? = price, 3rd ? = category, 4th ? = stock.
  const insert = db.prepare(
    'INSERT INTO products (name, price, category, stock) ' +
    'VALUES (?, ?, ?, ?)'
  );
  //          name             price  category       stock
  insert.run('Webcam HD',      24.99, 'video',       10);
  insert.run('USB Cable',      4.99,  'accessories', 50);
  insert.run('Wireless Mouse', 14.5,  'accessories', 0);
  insert.run('Monitor 24"',    129,   'screens',     5);
}

// ---------------------------------------------------------------------
// NEW: share db with other files (the routes)
// ---------------------------------------------------------------------
// How many rows does a table have?
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

// Starter customers, orders and order items, only when the table is empty.
// ORDER MATTERS: customers first, then orders, then order_items.
if (count('customers') === 0) {
  const addCustomer = db.prepare('INSERT INTO customers (name, email) VALUES (?,?)');

  addCustomer.run('Amira Khan', 'amira@example.com'); // id 1
  addCustomer.run('Ben Jones', 'ben@example.com'); // id 2
  addCustomer.run('Chloe Smith', 'chloe@example.com'); // id 3 (no orders)

  const addOrder = db.prepare('INSERT INTO orders (customer_id, order_date) VALUES(?, ?)');

  addOrder.run(1, '2026-12-01'); // order 1 for Amira
  addOrder.run(2, '2026-12-03'); // order 2 for Amira

  const addItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
  addItem.run(1, 2, 2, 4.99); // order 1: 2 x USB Cable
  addItem.run(1, 1, 1, 24.99); // order 1: 1 x Webcam HD
  addItem.run(2, 4, 1, 129); // order 2: 1 x Monitor 24"
}

module.exports = db;

// TEST (in the project folder):
//   node -e "console.log(require('./db').prepare('SELECT * FROM products').all())"

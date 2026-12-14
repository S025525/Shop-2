// =====================================================================
// routes/products.js – PRODUCT ROUTES (Tutorial 09 MODEL ANSWER: full CRUD)
// ---------------------------------------------------------------------
//   GET    /api/products       -> list of products (?category=  ?sort=)
//   GET    /api/products/:id   -> one product
//   POST   /api/products       -> add a new product        (uses validateProduct from validation.js)
//   PUT    /api/products/:id   -> change a product         (NEW, Ex 12)
//   DELETE /api/products/:id   -> remove a product         (NEW, Ex 13)
// =====================================================================

// Load Express, the library that handles requests and responses.
const express = require('express');

// Load our database from db.js. '..' means: go UP one folder (out of routes).
const db = require('../db');

// validateProduct now lives in its own file, so the tests can use it too (Session 2).
const { validateProduct } = require('../validation');

// A Router is a group of related routes. We export it at the end.
const router = express.Router();

/**
 * Converts a route parameter into a whole number.
 * @param {string} value - The text taken from the URL.
 * @returns {number|null} The number, or null if it is not a whole number.
 */
function parseId(value) {
  // Values from the URL are always TEXT: "3". Number("3") = 3, Number("abc") = NaN.
  const id = Number(value);
  // Whole number? Give it back. Otherwise give back null.
  return Number.isInteger(id) ? id : null;
}

// ---------------------------------------------------------------------
// Step 2 – GET /api/products -> all products (with optional filter and sort)
// ---------------------------------------------------------------------
router.get('/', (req, res) => {
  // req.query = the values after ? in the URL, e.g. ?category=video&sort=price
  const { category, sort } = req.query;

  // Get EVERY product from the database.
  // .prepare(sql) builds the statement; .all() runs it and gives back an ARRAY of rows.
  const allProducts = db.prepare('SELECT * FROM products').all();

  // Keep only one category, if one was chosen (filter() makes a new array).
  let result = category ? allProducts.filter(p => p.category === category) : allProducts;

  // Sort by price (lowest first) or by name (A to Z), if asked.
  if (sort === 'price') result = [...result].sort((a, b) => a.price - b.price);
  if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name));

  // Send the array of products as JSON.
  res.json(result);
});

// ---------------------------------------------------------------------
// Step 3 – GET /api/products/:id -> one product
// ---------------------------------------------------------------------
router.get('/:id', (req, res) => {
  // /api/products/3 -> req.params.id is "3" -> parseId gives 3
  const id = parseId(req.params.id);

  // Not a whole number (e.g. /api/products/abc)? 400 Bad Request, and stop.
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  // WHERE id = ? picks one row. .get(id) fills the ? with id and gives back
  // ONE row, or undefined if no product has that id (like find() on an array).
  const product = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(id);

  // No product (e.g. /api/products/999)? 404 Not Found, and stop.
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Send the product as JSON (200 OK is the default).
  res.json(product);
});

// ---------------------------------------------------------------------
// Step 4 – POST /api/products -> add a new product (from the admin form)
// ---------------------------------------------------------------------
router.post('/', (req, res) => {
  // req.body = the JSON sent by the admin form (needs app.use(express.json())).
  // Validation: ONE function call instead of a list of if statements (Exercise 11).
  // validateProduct also checks that a body was sent at all.
  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, price, category, stock = 0 } = req.body;

  // Save the product in the database.
  // Each ? is a placeholder: .run() fills them IN ORDER (name, price, category, stock).
  // We never put user input straight into the SQL text (that would allow SQL injection).
  // .run() gives back information; info.lastInsertRowid = the new product's id.
  const info = db
    .prepare('INSERT INTO products (name, price, category, stock) VALUES (?, ?, ?, ?)')
    .run(name.trim(), price, category.trim(), stock);

  // Read the new row back, so the answer has every column (including the new id).
  const product = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(info.lastInsertRowid);

  // 201 = Created. Send the new product back as JSON.
  res.status(201).json(product);
});

// ---------------------------------------------------------------------
// Exercise 12 – PUT /api/products/:id -> change a product
// ---------------------------------------------------------------------
router.put('/:id', (req, res) => {
  // 1. Is the id a whole number?
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  // 2. Is the new data valid? The SAME function as POST.
  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  // 3. UPDATE changes the row. WHERE id = ? makes sure ONLY this product changes.
  //    Without WHERE, EVERY product in the table would change!
  const { name, price, category, stock = 0 } = req.body;
  const info = db
    .prepare('UPDATE products SET name = ?, price = ?, category = ?, stock = ? WHERE id = ?')
    .run(name.trim(), price, category.trim(), stock, id);

  // 4. info.changes = how many rows were changed. 0 means no product has this id.
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // 5. Send back the product as it is now (200 OK).
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json(product);
});

// ---------------------------------------------------------------------
// Exercise 13 – DELETE /api/products/:id -> remove a product
// ---------------------------------------------------------------------
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  // DELETE removes the row. Again, WHERE id = ? is essential.
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);

  // Nothing deleted? Then there was no product with this id.
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ message: 'Product deleted', id });
});

// Share the routes with server.js
module.exports = router;

// =====================================================================
// routes/categories.js – CATEGORY ROUTE (end of Week 6: reads the database)
// ---------------------------------------------------------------------
//   GET /api/categories -> each category name ONCE, for the drop-down menu
// A category added in the admin form now appears in the menu automatically.
// =====================================================================

const express = require('express');
const db = require('../db');            // our database ('..' = up one folder)
const router = express.Router();

// ---------------------------------------------------------------------
// Step 5 – GET /api/categories
// ---------------------------------------------------------------------
router.get('/', (req, res) => {
  // SELECT DISTINCT = each different value only ONCE (no repeats).
  // "category AS name" names the column "name", because script.js reads .name
  // ORDER BY category = A to Z.  .all() gives back an array of rows:
  // [{ name: 'accessories' }, { name: 'screens' }, { name: 'video' }]
  const categories = db
    .prepare('SELECT DISTINCT category AS name FROM products ORDER BY category')
    .all();

  res.json(categories);
});

module.exports = router;

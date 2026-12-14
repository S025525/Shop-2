// models/productModel.js – every SQL query for products 
const db = require('../db'); 
 
function findAll() { 
  return db.prepare('SELECT * FROM products').all(); 
} 
 
function findById(id) { 
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id); 
} 
 
function create({ name, price, category, stock = 0 }) { 
  const info = db 
    .prepare('INSERT INTO products (name, price, category, stock) VALUES (?, ?, ?, ?)') 
    .run(name.trim(), price, category.trim(), stock); 
  return findById(info.lastInsertRowid); 
} 
 
function update(id, { name, price, category, stock = 0 }) { 
  const info = db 
    .prepare('UPDATE products SET name = ?, price = ?, category = ?, stock = ? WHERE id = ?') 
    .run(name.trim(), price, category.trim(), stock, id); 
  return info.changes === 0 ? undefined : findById(id); 
} 
 
function remove(id) { 
  return db.prepare('DELETE FROM products WHERE id = ?').run(id).changes > 0; 
} 
 
module.exports = { findAll, findById, create, update, remove }; 
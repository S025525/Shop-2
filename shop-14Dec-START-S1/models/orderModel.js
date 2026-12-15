// models/orderModel.js – SQL for orders 
const db = require('../db'); 
 
function findById(orderId) { 
  // JOIN 1: the order and its customer's name 
  const order = db.prepare(` 
    SELECT o.id, o.order_date, c.name AS customer 
    FROM orders AS o 
    JOIN customers AS c ON c.id = o.customer_id 
    WHERE o.id = ? 
  `).get(orderId); 
 
  if (!order) return undefined;            // no such order 
 
  // JOIN 2: each item with its product's name, and a calculation 
  const items = db.prepare(` 
    SELECT p.name, oi.quantity, oi.price, 
           oi.quantity * oi.price AS line_total 
    FROM order_items AS oi 
    JOIN products AS p ON p.id = oi.product_id 
    WHERE oi.order_id = ? 
  `).all(orderId); 
 
  // Add up the lines and round to pennies 
  const total = Math.round(items.reduce((sum, item) => sum + item.line_total, 0) * 100) / 100; 
 
  return { ...order, items, total }; 
} 

function findByCustomer(customerId) { 
  const rows = db.prepare(` 
    SELECT c.id AS customer_id, c.name, o.id AS order_id, o.order_date 
    FROM customers AS c 
    LEFT JOIN orders AS o ON o.customer_id = c.id 
    WHERE c.id = ? 
  `).all(customerId); 
 
  if (rows.length === 0) return undefined;   // no such customer 
 
  return { 
    id: rows[0].customer_id, 
    name: rows[0].name, 
    orders: rows 
      .filter(row => row.order_id !== null)  // Chloe's one row has order_id null 
      .map(row => ({ id: row.order_id, order_date: row.order_date })), 
  }; 
} 

module.exports = { findById, findByCustomer };
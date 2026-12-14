// look-inside.js – see what is inside shop.db. Run: node look-inside.js
const db = require('./db');

console.log('\nTables:');
console.log(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map(t => t.name));

console.log('\nForeign keys in orders:');
console.table(db.prepare('PRAGMA foreign_key_list(orders)').all(), ['from', 'table', 'to']);

console.log('\norder_items:');
console.table(db.prepare('SELECT * FROM order_items').all());

console.log('\nOrder 1 total:', db.prepare('SELECT ROUND(SUM(quantity * price), 2) AS total FROM order_items WHERE order_id = 1').get().total);

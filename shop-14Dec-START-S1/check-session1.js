// =====================================================================
// check-session1.js – SELF-CHECK for 14 December, Session 1
// ---------------------------------------------------------------------
// Run it in the project folder (the server does NOT need to be running):
//     node check-session1.js
// Every ✘ tells you what to build next. Aim for 11 out of 11 (12 with the Bonus).
// It never changes your data: every test insert is rolled back.
// =====================================================================
const fs = require('fs');
const path = require('path');
const db = require('./db');

let passed = 0;
let total = 0;

/** Runs one check and prints ✔ or ✘. */
function check(name, test) {
  total++;
  try {
    if (test()) {
      passed++;
      console.log(`  ✔ ${name}`);
    } else {
      console.log(`  ✘ ${name}`);
    }
  } catch (err) {
    console.log(`  ✘ ${name}  (${err.message})`);
  }
}

/** Runs SQL that SHOULD be refused. Returns the error message, or '' if it was saved. */
function refused(sql) {
  db.exec('SAVEPOINT check_only');
  try {
    db.prepare(sql).run();
    return '';                                    // it was saved: the rule is missing
  } catch (err) {
    return err.message;                           // refused: the rule works
  } finally {
    db.exec('ROLLBACK TO check_only; RELEASE check_only');   // undo anything saved
  }
}

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(t => t.name);
const links = (table) => (tables.includes(table) ? db.prepare(`PRAGMA foreign_key_list(${table})`).all() : []);
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

console.log('\nPart 1: the tables (schema.sql)');
check('1 customers table exists', () => tables.includes('customers'));
check('2 orders table exists', () => tables.includes('orders'));
check('3 order_items table exists', () => tables.includes('order_items'));
check('4 orders.customer_id REFERENCES customers(id)',
  () => links('orders').some(f => f.from === 'customer_id' && f.table === 'customers' && f.to === 'id'));
check('5 order_items links to BOTH orders(id) and products(id)', () => {
  const f = links('order_items');
  return f.some(x => x.from === 'order_id' && x.table === 'orders')
      && f.some(x => x.from === 'product_id' && x.table === 'products');
});

console.log('\nPart 2: the data (db.js) and the rules');
check('6 seed data: at least 3 customers, 2 orders, 3 order items',
  () => count('customers') >= 3 && count('orders') >= 2 && count('order_items') >= 3);
check('7 an order for customer 99 is refused (FOREIGN KEY)',
  () => /FOREIGN KEY/.test(refused('INSERT INTO orders (customer_id) VALUES (99)')));
check('8 a quantity of 0 is refused (CHECK)',
  () => /CHECK/.test(refused('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (1, 1, 0, 1)')));
check('9 order 1 adds up to 34.97 (2 × 4.99 + 1 × 24.99)',
  () => db.prepare('SELECT ROUND(SUM(quantity * price), 2) AS total FROM order_items WHERE order_id = 1').get().total === 34.97);

console.log('\nPart 3: the model (models/productModel.js)');
check('10 the model has findAll, findById, create, update and remove', () => {
  const Product = require('./models/productModel');
  return ['findAll', 'findById', 'create', 'update', 'remove'].every(name => typeof Product[name] === 'function');
});
check('11 routes/products.js has no SQL left in it', () => {
  const routes = fs.readFileSync(path.join(__dirname, 'routes', 'products.js'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');          // ignore comments
  return !/db\.prepare|SELECT |INSERT |UPDATE |DELETE FROM/.test(routes);
});

// BONUS: only checked once models/orderModel.js exists
if (fs.existsSync(path.join(__dirname, 'models', 'orderModel.js'))) {
  console.log('\nBonus: the transaction (models/orderModel.js)');
  check('B an order with too little stock saves NOTHING', () => {
    const { placeOrder } = require('./models/orderModel');
    const before = { orders: count('orders'), stock: db.prepare('SELECT stock FROM products WHERE id = 1').get().stock };
    try {
      placeOrder(1, [{ productId: 2, quantity: 1 }, { productId: 1, quantity: 999999 }]);
    } catch (err) { /* expected: not enough stock */ }
    const after = { orders: count('orders'), stock: db.prepare('SELECT stock FROM products WHERE id = 1').get().stock };
    return before.orders === after.orders && before.stock === after.stock;
  });
}

console.log(`\nScore: ${passed} out of ${total}\n`);

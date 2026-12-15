// =====================================================================
// check-session2.js – SELF-CHECK for 14 December, Session 2
// ---------------------------------------------------------------------
// Run it in the project folder (the server does NOT need to be running):
//     node check-session2.js
// Every ✘ tells you what to build next. Aim for 10 out of 10 (11 with the Bonus).
// =====================================================================
const fs = require('fs');
const path = require('path');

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

// Read a file without its comments ('' if it does not exist yet).
const read = (...parts) => {
  const file = path.join(__dirname, ...parts);
  if (!fs.existsSync(file)) return '';
  const text = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');      // HTML comments
  return text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\s\/\/ .*$/gm, '');   // JS comments (also inside <script>)
};
const Order = () => require('./models/orderModel');

console.log('\nPart 1: JOINs in the model (models/orderModel.js)');
check('1 findById(1) gives order 1 with the customer name Amira Khan', () => Order().findById(1).customer === 'Amira Khan');
check('2 order 1 has 2 items WITH product names, and a total of 34.97', () => {
  const order = Order().findById(1);
  return order.items.length === 2 && order.items.every(i => typeof i.name === 'string') && order.total === 34.97;
});
check('3 findById(99) gives undefined (no such order)', () => Order().findById(99) === undefined);
check('4 findByCustomer(3) keeps Chloe, with an EMPTY orders list (LEFT JOIN)', () => {
  const customer = Order().findByCustomer(3);
  return customer.name === 'Chloe Smith' && Array.isArray(customer.orders) && customer.orders.length === 0;
});

console.log('\nPart 2: the routes');
check('5 server.js uses /api/orders and /api/customers',
  () => /\/api\/orders/.test(read('server.js')) && /\/api\/customers/.test(read('server.js')));
check('6 order.html builds a table row for each item', () => /insertRow|createElement\(\s*['"]tr/.test(read('public', 'order.html')));

console.log('\nPart 3: responsive pages (Bootstrap)');
check('7 index.html has the viewport tag and the Bootstrap CSS', () => {
  const page = read('public', 'index.html');
  return /name="viewport"/.test(page) && /bootstrap(\.min)?\.css/.test(page);
});
check('8 products show as cards: 1 per row on a phone, more on a laptop', () => {
  const code = read('public', 'script.js') + read('public', 'index.html');
  return /col-12/.test(code) && /col-(sm|md|lg)-\d/.test(code) && /card/.test(code);
});

console.log('\nPart 4: error handlers (server.js)');
check('9 a 404 handler for /api URLs', () => /app\.use\(\s*['"]\/api['"]/.test(read('server.js')) && /404/.test(read('server.js')));
check('10 a 500 error handler with 4 parameters (err, req, res, next)',
  () => /\(\s*err\s*,\s*req\s*,\s*res\s*,\s*next\s*\)/.test(read('server.js')) && /500/.test(read('server.js')));

// BONUS: only checked once validation.js has validateProductAll
const validation = require('./validation');
if (typeof validation.validateProductAll === 'function') {
  console.log('\nBonus: every error at once (validation.js)');
  check('B validateProductAll gives 2 errors for an empty name AND a price of -1', () => {
    const errors = validation.validateProductAll({ name: '', price: -1, category: 'video' });
    return errors.length === 2 && errors.every(e => e.field && e.message);
  });
}

console.log(`\nScore: ${passed} out of ${total}\n`);

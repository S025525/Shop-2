// =====================================================================
// tests/validateProduct.test.js – UNIT TESTS for validateProduct() (Session 2 finished example)
// ---------------------------------------------------------------------
// Uses Node's built-in test runner: nothing to install.
// Run in the project folder with:   npm test   (or:  node --test)
// =====================================================================

const test = require('node:test');
const assert = require('node:assert');
const { validateProduct } = require('../validation');

// A valid product. Each test copies it and changes ONE value.
const goodProduct = { name: 'Wireless Mouse', price: 12.99, category: 'computer', stock: 4 };

test('T1 a valid product gives no error', () => {
  assert.strictEqual(validateProduct(goodProduct), null);
});

test('T2 a missing stock is allowed (it becomes 0)', () => {
  const { stock, ...noStock } = goodProduct;
  assert.strictEqual(validateProduct(noStock), null);
});

test('T3 a price of 0 is allowed (a free item)', () => {
  assert.strictEqual(validateProduct({ ...goodProduct, price: 0 }), null);
});

test('T4 a price of -0.01 is rejected', () => {
  assert.match(validateProduct({ ...goodProduct, price: -0.01 }), /price/);
});

test('T5 a name of only spaces is rejected', () => {
  assert.strictEqual(validateProduct({ ...goodProduct, name: '   ' }), 'name is required');
});

test('T6 a missing category is rejected', () => {
  const { category, ...noCategory } = goodProduct;
  assert.strictEqual(validateProduct(noCategory), 'category is required');
});

test('T7 a stock of 2.5 is rejected', () => {
  assert.match(validateProduct({ ...goodProduct, stock: 2.5 }), /stock/);
});

test('T8 a price sent as text "12" is rejected', () => {
  assert.match(validateProduct({ ...goodProduct, price: '12' }), /price/);
});

test('T9 no data at all is rejected', () => {
  assert.strictEqual(validateProduct(undefined), 'No product data was sent');
});

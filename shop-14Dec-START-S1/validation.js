// =====================================================================
// validation.js – CHECKS FOR PRODUCT DATA (Session 2 finished example)
// ---------------------------------------------------------------------
// Moved out of routes/products.js so that BOTH the routes AND the tests
// can use it. One function = the rules are written once.
// Run the tests with:   npm test
// =====================================================================

/**
 * Checks that product data sent by the browser is valid.   (Exercise 11)
 * One function used by BOTH POST and PUT, so the rules are written only once.
 * @param {Object} product - The data from req.body.
 * @returns {string|null} An error message, or null if the data is valid.
 */
function validateProduct(product) {
  // No JSON body at all?
  if (!product || typeof product !== 'object') {
    return 'No product data was sent';
  }

  // Take the values out of the object. stock = 0 if it was not sent.
  const { name, price, category, stock = 0 } = product;

  // Name and category must be text and not just spaces.
  if (typeof name !== 'string' || name.trim() === '') {
    return 'name is required';
  }
  if (typeof category !== 'string' || category.trim() === '') {
    return 'category is required';
  }

  // Price must be a number, 0 or more (the same rule as Week 6).
  if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
    return 'price must be a number, 0 or more';
  }

  // Stock must be a whole number, 0 or more.
  if (!Number.isInteger(stock) || stock < 0) {
    return 'stock must be a whole number, 0 or more';
  }

  // Every check passed.
  return null;
}

// Share the function with routes/products.js and tests/validateProduct.test.js
module.exports = { validateProduct };

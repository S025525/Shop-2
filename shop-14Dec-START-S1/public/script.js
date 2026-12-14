// =====================================================================
// public/script.js – the FRONT END of our online shop
// ---------------------------------------------------------------------
// This file runs in the BROWSER (not on the server). It:
//   1. Fills the category drop-down menu from the API (/api/categories)
//   2. Asks the server for products (/api/products), with the chosen
//      category and sort order
//   3. Shows the products on the page as a list
//   4. Loads the list again whenever the user changes a drop-down menu
//
// It needs these elements in index.html:
//   <select id="category"> with a first option <option value="">All</option>
//   <select id="sort">     with options value="", "price" and "name"
//   <ul id="products"></ul>
// =====================================================================


// ---------------------------------------------------------------------
// FUNCTION 1: getProducts – ask the server for products
// ---------------------------------------------------------------------

/**
 * Fetches products from the shop's API.
 * @param {string} category - Only this category, or an empty string for all.
 * @param {string} sort - 'price', 'name' or an empty string.
 * @returns {Promise<Object[]>} The product objects.
 */
// "async" means this function can use "await" (wait for the server to answer).
async function getProducts(category, sort) {
  // URLSearchParams builds the part of the URL after the ?
  // e.g. category=video&sort=price  (it also handles spaces and symbols safely)
  const params = new URLSearchParams();

  // Only add a filter if the user chose one (an empty string '' counts as false).
  if (category) params.set('category', category);
  if (sort) params.set('sort', sort);

  // Turn the parameters into text, e.g. "category=video&sort=price" (or "" if none).
  const query = params.toString();

  // Build the full address. Ternary (? :) = a short if/else:
  // if there is a query -> "/api/products?category=video", else -> "/api/products"
  const address = query ? `/api/products?${query}` : '/api/products';

  // Send a GET request to OUR server and WAIT for the response.
  const response = await fetch(address);

  // response.ok is true for status 200–299. If the server sent an error
  // (e.g. 400 or 500), stop here by "throwing" an error.
  // The error is caught later by the try/catch in init().
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  // Turn the JSON text into a JavaScript array of product objects and give it back.
  return response.json();
}


// ---------------------------------------------------------------------
// FUNCTION 2: showProducts – put the products on the page
// ---------------------------------------------------------------------

/**
 * Displays products as a list.
 * @param {Object[]} products - The product objects.
 */
function showProducts(products) {
  // Find the <ul id="products"> element on the page.
  const list = document.querySelector('#products');

  // Empty the list first, so old products do not stay when the filters change.
  list.innerHTML = '';

  // No products for these filters? Show a message and stop the function.
  if (products.length === 0) {
    list.textContent = 'No products found.';
    return;
  }

  // Loop: run the code inside once for EACH product in the array.
  for (const product of products) {
    // Create a new list item: <li></li> (it is not on the page yet).
    const item = document.createElement('li');

    // Ternary: if stock is more than 0 -> 'In stock', otherwise -> 'Sold out'.
    const stockText = product.stock > 0 ? 'In stock' : 'Sold out';

    // Put the text in the <li>. Template literal `${ }` inserts each value.
    // toFixed(2) shows the price with 2 decimal places: 14.5 -> "14.50".
    // textContent (not innerHTML) is SAFER: text from the database is shown
    // as plain text and can never run as HTML or code.
    item.textContent = `${product.name} (${product.category}): £${product.price.toFixed(2)} - ${stockText}`;

    // Add the <li> to the end of the list, so it appears on the page.
    list.append(item);
  }
}


// ---------------------------------------------------------------------
// FUNCTION 3: init – read the menus, load the products, show them
// ---------------------------------------------------------------------

/** Loads the products for the chosen filters and shows them, or shows a message if it fails. */
async function init() {
  // Read the value the user has chosen in each drop-down menu ('' = nothing chosen).
  const category = document.querySelector('#category').value;
  const sort = document.querySelector('#sort').value;

  // try = "try to do this"; if anything inside fails, jump to catch.
  try {
    // First WAIT for getProducts to give back the products,
    // then pass them straight to showProducts to display them.
    showProducts(await getProducts(category, sort));
  } catch (error) {
    // Something went wrong (server not running, wrong URL, error status...).
    // Write the full error in the browser console (F12) for the developer...
    console.error(error);
    // ...and show a friendly message to the user on the page.
    document.querySelector('#products').textContent = 'Sorry, the products could not be loaded.';
  }
}


// ---------------------------------------------------------------------
// FUNCTION 4: loadCategories – fill the category drop-down from the API
// ---------------------------------------------------------------------

/** Fills the category menu from the API. */
async function loadCategories() {
  // Ask the server for the list of categories and WAIT for the answer.
  const response = await fetch('/api/categories');

  // Turn the JSON into an array, e.g. [{ name: 'accessories' }, { name: 'video' }]
  const categories = await response.json();

  // Find the <select id="category"> drop-down menu.
  const menu = document.querySelector('#category');

  // Loop through the categories. { name } takes the "name" value out of
  // each object (destructuring), so we can use name directly.
  for (const { name } of categories) {
    // Create a new <option> for the menu.
    const option = document.createElement('option');
    option.value = name;        // the value sent to the server when chosen
    option.textContent = name;  // the text the user sees in the menu
    menu.append(option);        // add the option to the drop-down
  }
}


// ---------------------------------------------------------------------
// START: what runs when the page loads
// ---------------------------------------------------------------------

// Event listeners: when the user CHANGES a drop-down menu, run init again,
// so the list updates straight away with the new filter or sort order.
document.querySelector('#category').addEventListener('change', init);
document.querySelector('#sort').addEventListener('change', init);

// First fill the category menu. .finally(init) means: when that is FINISHED
// (whether it worked or failed), load and show the products.
loadCategories().finally(init);

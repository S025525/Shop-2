// =====================================================================
// server.js – STARTS the web server
// ---------------------------------------------------------------------
// 1. Creates the Express app
// 2. Lets the app read JSON sent by the admin form
// 3. Sends the front-end files (public folder) to the browser
// 4. Sends every /api/... request to the right routes file
// 5. Starts listening on port 3000
// =====================================================================

// Load Express, the library that handles requests and responses.
const express = require('express');

// Load Node's built-in "path" module (builds file paths that work on every computer).
const path = require('path');

// Load our routes files. Each one is a Router with a group of routes.
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders'); 
const customerRoutes = require('./routes/customers'); 
// Create the app. "app" is our whole back end.
const app = express();

// The port number: the "door" the server listens on.
const PORT = 3000;

// Read JSON in the body of a request (from the admin form) and put it in req.body.
// Without this line, req.body is undefined.
app.use(express.json());

// Send the files in the public folder (index.html, script.js, admin.html) to the browser.
app.use(express.static(path.join(__dirname, 'public')));

// Every URL that starts with /api/products goes to routes/products.js
app.use('/api/products', productRoutes);

// Every URL that starts with /api/categories goes to routes/categories.js
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes); 
app.use('/api/customers', customerRoutes); 

// Start the server. The function runs once it is listening.
app.listen(PORT, () => {
  console.log(`Shop running at http://localhost:${PORT}`);
});

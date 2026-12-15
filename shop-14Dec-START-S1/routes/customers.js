const express = require('express'); 
const Order = require('../models/orderModel'); 
 
const router = express.Router(); 
 
router.get('/:id/orders', (req, res) => { 
  const id = Number(req.params.id); 
  if (!Number.isInteger(id)) { 
    return res.status(400).json({ error: 'id must be a whole number' }); 
  } 
  const customer = Order.findByCustomer(id); 
  if (!customer) { 
    return res.status(404).json({ error: 'Customer not found' }); 
  } 
  res.json(customer); 
}); 
 
module.exports = router; 
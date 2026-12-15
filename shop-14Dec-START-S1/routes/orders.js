const express = require('express'); 
const Order = require('../models/orderModel'); 
 
const router = express.Router(); 
 
router.get('/:id', (req, res) => { 
  const id = Number(req.params.id); 
  if (!Number.isInteger(id)) { 
    return res.status(400).json({ error: 'id must be a whole number' }); 
  } 
  const order = Order.findById(id); 
  if (!order) { 
    return res.status(404).json({ error: 'Order not found' }); 
  } 
  res.json(order); 
}); 
 
module.exports = router; 
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// GET all orders (Admin)
router.get('/', orderController.getAllOrders);

// GET a single order by ID
router.get('/:id', orderController.getOrderById);

// POST create a new order (from website or WhatsApp checkout)
router.post('/', orderController.createOrder);

// PUT update an order status (Admin)
router.put('/:id/status', orderController.updateOrderStatus);

module.exports = router;

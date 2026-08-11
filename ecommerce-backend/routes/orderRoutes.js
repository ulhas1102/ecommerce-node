// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public / User – checkout (protected)
router.post('/checkout', verifyToken, orderController.checkout);


// Customer route to view their order history
router.get('/my-orders', verifyToken, orderController.getMyOrders);

// Admin routes
router.get('/', verifyToken, isAdmin, orderController.getAllOrders);
router.get('/stats', verifyToken, isAdmin, orderController.getOrderStats);   // optional
router.get('/:id', verifyToken, isAdmin, orderController.getOrderById);
router.put('/:id/status', verifyToken, isAdmin, orderController.updateOrderStatus);
router.delete('/:id', verifyToken, isAdmin, orderController.deleteOrder);

module.exports = router;
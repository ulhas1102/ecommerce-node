const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { optionalAuth } = require('../middleware/auth');

// All cart routes use optionalAuth (Guests and logged-in users allowed!)
router.post('/add', optionalAuth, cartController.addToCart);
router.get('/', optionalAuth, cartController.getCart);
router.put('/update/:id', optionalAuth, cartController.updateCartItem); // Added for quantity updates
router.delete('/remove/:id', optionalAuth, cartController.removeFromCart);

module.exports = router;
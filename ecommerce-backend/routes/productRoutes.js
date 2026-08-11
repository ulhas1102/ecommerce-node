const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middleware/auth'); // Import isAdmin!
const upload = require('../middleware/upload');

// Public routes (Guests can still view products)
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Protected routes (Require login AND Admin role)
router.post('/', verifyToken, isAdmin, upload.single('image'), productController.createProduct);
router.put('/:id', verifyToken, isAdmin, upload.single('image'), productController.updateProduct);
router.delete('/:id', verifyToken, isAdmin, productController.deleteProduct);

module.exports = router;
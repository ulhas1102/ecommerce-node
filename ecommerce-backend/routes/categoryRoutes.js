const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const categoryController = require('../controllers/categoryController');
const { verifyToken, isAdmin } = require('../middleware/auth'); // Adjust if you named it just 'auth.js'

// -------------------------------------------------------------------
// Multer Setup for Image Uploads
// -------------------------------------------------------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/categories/');
    },
    filename: (req, file, cb) => {
        cb(null, `category-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

// -------------------------------------------------------------------
// Public routes (Storefront views)
// -------------------------------------------------------------------
// Gets all categories (supports ?format=tree and ?includeInactive=true)
router.get('/', categoryController.getAllCategories);

// Gets a single category by its SEO slug
router.get('/slug/:slug', categoryController.getCategoryBySlug);

// -------------------------------------------------------------------
// Protected routes (require login AND Admin role)
// -------------------------------------------------------------------
// The upload.single('image') middleware grabs the file before it hits the controller
router.post('/', verifyToken, isAdmin, upload.single('image'), categoryController.createCategory);
router.put('/:id', verifyToken, isAdmin, upload.single('image'), categoryController.updateCategory);
router.delete('/:id', verifyToken, isAdmin, categoryController.deleteCategory);

module.exports = router;
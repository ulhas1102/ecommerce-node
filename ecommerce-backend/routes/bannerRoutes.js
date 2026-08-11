const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload'); // <--- 1. Import your upload middleware

// Public route – website homepage fetches active banners
router.get('/', bannerController.getActiveBanners);

// Admin routes – manage banners
router.get('/admin/all', verifyToken, isAdmin, bannerController.getAllBanners);
router.post('/admin', verifyToken, isAdmin, upload.single('image'), bannerController.createBanner); // <--- 2. Added upload middleware
router.put('/admin/:id', verifyToken, isAdmin, upload.single('image'), bannerController.updateBanner); // <--- 3. Added upload middleware
router.delete('/admin/:id', verifyToken, isAdmin, bannerController.deleteBanner);

module.exports = router;
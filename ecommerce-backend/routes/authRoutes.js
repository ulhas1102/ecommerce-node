const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Admin route to fetch all users for the dashboard counter
router.get('/users', verifyToken, isAdmin, authController.getAllUsers);

module.exports = router;
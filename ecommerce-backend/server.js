const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

// ─── Routes ──────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const bannerRoutes = require('./routes/bannerRoutes');


// ─── Middleware ──────────────────────────────────────────
const { verifyToken } = require('./middleware/auth');

const app = express();

// ─── CORS Configuration ──────────────────────────────────
const allowedOrigins = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json());          // parse JSON bodies
app.use(cookieParser());          // parse cookies

// ─── Static Files ────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API Routes ──────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);        // ← your order routes
app.use('/api/categories', categoryRoutes);
app.use('/api/banners', bannerRoutes);

// ─── Health Check ────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'Server is up and running' });
});

// ─── Example Protected Route ─────────────────────────────
app.get('/api/profile', verifyToken, (req, res) => {
    res.status(200).json({
        message: 'Welcome to your VIP profile!',
        user: req.user
    });
});

// ─── Catch‑All 404 Handler ──────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// ─── Global Error Handler ───────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// ─── Start Server ────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ E-commerce API running on port ${PORT}`);
    console.log(`🌐 Frontend allowed: ${allowedOrigins}`);
});
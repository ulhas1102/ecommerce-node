// controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// 1. Register a new Customer (With Auto-Login)
exports.register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    try {
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert new user. Role defaults to 'customer' in the DB.
        const [result] = await db.query(
            'INSERT INTO Users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        // Auto-login after registration
        const token = jwt.sign(
            { userId: result.insertId, role: 'customer' },
            process.env.JWT_SECRET || 'your_super_secret_key',
            { expiresIn: '7d' } // Customers stay logged in for 7 days
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 Days in milliseconds
        });

        res.status(201).json({
            message: 'Registration successful',
            user: { id: result.insertId, name, email, role: 'customer' }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'This email is already registered' });
        }
        res.status(500).json({ message: 'Server error during registration', error: error.message });
    }
};

// 2. Log in User (Handles both Admins and Customers)
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(401).json({ message: 'Invalid email or password' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

        // Dynamic expiration: Admins get 1 hour, Customers get 7 days
        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET || 'your_super_secret_key',
            { expiresIn: user.role === 'admin' ? '1h' : '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: (user.role === 'admin' ? 1 : 168) * 3600000 // 1 hr or 7 days
        });

        // Send back user data (excluding password) so React can display "Welcome, Name"
        res.status(200).json({
            message: 'Logged in successfully',
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during login', error: error.message });
    }
};

// 3. Logout User (Destroys Cookie)
exports.logout = (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0) // Instantly expire the cookie
    });
    res.status(200).json({ message: 'Logged out successfully' });
};

// 4. Get All Users (For Admin Dashboard Statistics)
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, created_at FROM Users');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
};
const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    // 1. Grab the token from the HTTP-only cookie
    const token = req.cookies.token;

    // 2. If there is no token, reject the request
    if (!token) {
        return res.status(401).json({ message: 'Access Denied. No token provided.' });
    }

    try {
        // 3. Verify the token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Attach the decoded user data (like userId and role) to the request
        req.user = decoded;

        // 5. Move on to the actual route controller
        next();
    } catch (error) {
        res.status(403).json({ message: 'Invalid or expired token.' });
    }
};
// Add this below your existing verifyToken function
exports.isAdmin = (req, res, next) => {
    // req.user is attached by the verifyToken middleware
    if (req.user && req.user.role === 'admin') {
        next(); // They are an admin, let them proceed
    } else {
        res.status(403).json({ message: 'Access Denied. Admins only.' });
    }
};
exports.optionalAuth = (req, res, next) => {
    const token = req.cookies.token;
    if (token) {
        try {
            // If they have a token, attach their user data
            req.user = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
        } catch (error) {
            // If token is expired, just treat them as a guest
            req.user = null;
        }
    } else {
        req.user = null; // Guest user
    }
    next();
};
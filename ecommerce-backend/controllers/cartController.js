const db = require('../config/db');
const crypto = require('crypto');

// 1. Add an item to the cart (With Stock Validation & Variation support)
exports.addToCart = async (req, res) => {
    const { product_id, quantity = 1, variation_id } = req.body;
    const userId = req.user ? req.user.userId : null;
    let sessionId = req.cookies.sessionId;

    if (!userId && !sessionId) {
        sessionId = crypto.randomBytes(16).toString('hex');
        res.cookie('sessionId', sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 Days
        });
    }

    try {
        // A. Validate stock availability before adding
        if (variation_id) {
            const [varStock] = await db.query('SELECT stock_quantity FROM Product_Variations WHERE id = ?', [variation_id]);
            if (varStock.length === 0 || varStock[0].stock_quantity < quantity) {
                return res.status(400).json({ message: 'Selected variation is out of stock or insufficient quantity available' });
            }
        } else {
            const [prodStock] = await db.query('SELECT stock_quantity FROM Products WHERE id = ?', [product_id]);
            if (prodStock.length === 0 || prodStock[0].stock_quantity < quantity) {
                return res.status(400).json({ message: 'Product is out of stock or insufficient quantity available' });
            }
        }

        // B. Get or Create Cart
        let carts;
        if (userId) {
            [carts] = await db.query('SELECT id FROM Carts WHERE user_id = ?', [userId]);
        } else {
            [carts] = await db.query('SELECT id FROM Carts WHERE session_id = ?', [sessionId]);
        }

        let cartId;
        if (carts.length === 0) {
            const [newCart] = await db.query(
                'INSERT INTO Carts (user_id, session_id) VALUES (?, ?)',
                [userId || null, userId ? null : sessionId]
            );
            cartId = newCart.insertId;
        } else {
            cartId = carts[0].id;
        }

        // C. Check if exact product + variation combo is already in cart
        let checkQuery = 'SELECT id, quantity FROM Cart_Items WHERE cart_id = ? AND product_id = ?';
        let checkParams = [cartId, product_id];

        if (variation_id) {
            checkQuery += ' AND variation_id = ?';
            checkParams.push(variation_id);
        } else {
            checkQuery += ' AND variation_id IS NULL';
        }

        const [existingItems] = await db.query(checkQuery, checkParams);

        if (existingItems.length > 0) {
            await db.query(
                'UPDATE Cart_Items SET quantity = quantity + ? WHERE id = ?',
                [quantity, existingItems[0].id]
            );
        } else {
            await db.query(
                'INSERT INTO Cart_Items (cart_id, product_id, quantity, variation_id) VALUES (?, ?, ?, ?)',
                [cartId, product_id, quantity, variation_id || null]
            );
        }

        res.status(200).json({ message: 'Item added to cart successfully', isGuest: !userId });
    } catch (error) {
        res.status(500).json({ message: 'Error adding to cart', error: error.message });
    }
};

// 2. Get the user's cart (Calculates variations, price adjustments, and totals)
exports.getCart = async (req, res) => {
    const userId = req.user ? req.user.userId : null;
    const sessionId = req.cookies.sessionId;

    try {
        let query = `
            SELECT 
                ci.id as cart_item_id, 
                ci.quantity, 
                p.id as product_id, 
                p.name, 
                p.price as base_price, 
                p.image_url,
                v.id as variation_id,
                v.variation_name,
                v.variation_value,
                v.price_adjustment
            FROM Carts c
            JOIN Cart_Items ci ON c.id = ci.cart_id
            JOIN Products p ON ci.product_id = p.id
            LEFT JOIN Product_Variations v ON ci.variation_id = v.id
        `;
        let queryParams = [];

        if (userId) {
            query += ` WHERE c.user_id = ?`;
            queryParams.push(userId);
        } else if (sessionId) {
            query += ` WHERE c.session_id = ?`;
            queryParams.push(sessionId);
        } else {
            return res.status(200).json({ items: [], cartTotal: "0.00" });
        }

        const [cartItems] = await db.query(query, queryParams);

        let totalAmount = 0;
        const formattedItems = cartItems.map(item => {
            const finalPrice = parseFloat(item.base_price) + (item.price_adjustment ? parseFloat(item.price_adjustment) : 0);
            totalAmount += finalPrice * item.quantity;

            return {
                cart_item_id: item.cart_item_id,
                product_id: item.product_id,
                name: item.name,
                image_url: item.image_url,
                quantity: item.quantity,
                variation: item.variation_id ? {
                    id: item.variation_id,
                    name: item.variation_name,
                    value: item.variation_value
                } : null,
                unit_price: finalPrice.toFixed(2),
                total_price: (finalPrice * item.quantity).toFixed(2)
            };
        });

        res.status(200).json({
            items: formattedItems,
            cartTotal: totalAmount.toFixed(2)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching cart', error: error.message });
    }
};

// 3. Update Cart Item Quantity
exports.updateCartItem = async (req, res) => {
    const cartItemId = req.params.id;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
        return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    try {
        const [result] = await db.query('UPDATE Cart_Items SET quantity = ? WHERE id = ?', [quantity, cartItemId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Cart item not found' });

        res.status(200).json({ message: 'Cart updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating cart item', error: error.message });
    }
};

// 4. Remove an item from the cart
exports.removeFromCart = async (req, res) => {
    const cartItemId = req.params.id;

    try {
        const [result] = await db.query('DELETE FROM Cart_Items WHERE id = ?', [cartItemId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found in cart' });

        res.status(200).json({ message: 'Item removed from cart' });
    } catch (error) {
        res.status(500).json({ message: 'Error removing item', error: error.message });
    }
};
const db = require('../config/db');

// ===========================================================================
// PUBLIC / USER – Checkout (Advanced with Variation Support)
// ===========================================================================
exports.checkout = async (req, res) => {
    const userId = req.user.userId;
    const { shipping_address } = req.body;

    if (!shipping_address) {
        return res.status(400).json({ message: 'Shipping address is required' });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Get the user's cart and items (Including variations and price adjustments)
        const [cartItems] = await connection.query(`
            SELECT 
                ci.id as cart_item_id, 
                ci.quantity, 
                p.id as product_id, 
                p.price as base_price, 
                p.stock_quantity as product_stock,
                v.id as variation_id,
                v.price_adjustment,
                v.stock_quantity as variation_stock
            FROM Carts c
            JOIN Cart_Items ci ON c.id = ci.cart_id
            JOIN Products p ON ci.product_id = p.id
            LEFT JOIN Product_Variations v ON ci.variation_id = v.id
            WHERE c.user_id = ?
        `, [userId]);

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Your cart is empty' });
        }

        let totalAmount = 0;
        const processedItems = [];

        // 2. Validate stock and calculate final unit prices
        for (let item of cartItems) {
            const hasVariation = item.variation_id !== null;
            const availableStock = hasVariation ? item.variation_stock : item.product_stock;

            if (availableStock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    message: `Insufficient stock for product ID ${item.product_id}${hasVariation ? ' (Selected Variation)' : ''}`
                });
            }

            const unitPrice = parseFloat(item.base_price) + (item.price_adjustment ? parseFloat(item.price_adjustment) : 0);
            totalAmount += unitPrice * item.quantity;

            processedItems.push({
                product_id: item.product_id,
                variation_id: item.variation_id,
                quantity: item.quantity,
                price: unitPrice,
                hasVariation
            });
        }

        // 3. Create the Order
        const [orderResult] = await connection.query(
            'INSERT INTO Orders (user_id, total_amount, shipping_address, status) VALUES (?, ?, ?, ?)',
            [userId, totalAmount, shipping_address, 'pending']
        );
        const orderId = orderResult.insertId;

        // 4. Move items to Order_Items and reduce appropriate inventory stock
        for (let item of processedItems) {
            await connection.query(
                'INSERT INTO Order_Items (order_id, product_id, variation_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
                [orderId, item.product_id, item.variation_id, item.quantity, item.price]
            );

            if (item.hasVariation) {
                await connection.query(
                    'UPDATE Product_Variations SET stock_quantity = stock_quantity - ? WHERE id = ?',
                    [item.quantity, item.variation_id]
                );
            } else {
                await connection.query(
                    'UPDATE Products SET stock_quantity = stock_quantity - ? WHERE id = ?',
                    [item.quantity, item.product_id]
                );
            }
        }

        // 5. Empty the cart
        const [carts] = await connection.query('SELECT id FROM Carts WHERE user_id = ?', [userId]);
        if (carts.length > 0) {
            await connection.query('DELETE FROM Cart_Items WHERE cart_id = ?', [carts[0].id]);
        }

        await connection.commit();

        res.status(201).json({
            message: 'Checkout successful! Order placed.',
            orderId: orderId,
            total: totalAmount.toFixed(2)
        });

    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Checkout failed', error: error.message });
    } finally {
        connection.release();
    }
};

// ===========================================================================
// ADMIN – Get all orders (with filters & customer details)
// ===========================================================================
exports.getAllOrders = async (req, res) => {
    const { status, limit = 100, offset = 0 } = req.query;

    try {
        let query = `
            SELECT 
                o.id,
                o.user_id,
                o.total_amount,
                o.shipping_address,
                o.status,
                o.created_at,
                COALESCE(u.email, 'Customer') AS user_name,
                u.email AS user_email,
                (SELECT COUNT(*) FROM Order_Items WHERE order_id = o.id) AS item_count
            FROM Orders o
            LEFT JOIN Users u ON o.user_id = u.id
        `;
        const params = [];

        if (status && status !== 'all') {
            query += ` WHERE o.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const [orders] = await db.query(query, params);
        res.status(200).json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
};

// ===========================================================================
// ADMIN – Get a single order by ID (with items and variations)
// ===========================================================================
exports.getOrderById = async (req, res) => {
    const { id } = req.params;

    try {
        const [orderRows] = await db.query(`
            SELECT 
                o.id,
                o.user_id,
                o.total_amount,
                o.shipping_address,
                o.status,
                o.created_at,
                COALESCE(u.email, 'Customer') AS user_name,
                u.email AS user_email
            FROM Orders o
            LEFT JOIN Users u ON o.user_id = u.id
            WHERE o.id = ?
        `, [id]);

        if (orderRows.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const order = orderRows[0];

        const [items] = await db.query(`
            SELECT 
                oi.product_id,
                oi.variation_id,
                oi.quantity,
                oi.price,
                COALESCE(p.name, CONCAT('Product #', oi.product_id)) AS product_name,
                p.image_url,
                v.variation_name,
                v.variation_value
            FROM Order_Items oi
            LEFT JOIN Products p ON oi.product_id = p.id
            LEFT JOIN Product_Variations v ON oi.variation_id = v.id
            WHERE oi.order_id = ?
        `, [id]);

        order.items = items;

        res.status(200).json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: 'Error fetching order', error: error.message });
    }
};

// ===========================================================================
// ADMIN – Update order status (Restores stock if cancelled)
// ===========================================================================
exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status. Allowed: ' + validStatuses.join(', ') });
    }

    try {
        const [order] = await db.query('SELECT id, status FROM Orders WHERE id = ?', [id]);
        if (order.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order[0].status === 'delivered' || order[0].status === 'cancelled') {
            return res.status(400).json({ message: `Cannot change status of ${order[0].status} order` });
        }

        await db.query('UPDATE Orders SET status = ? WHERE id = ?', [status, id]);

        // If status is cancelled, restore stock for products and variations
        if (status === 'cancelled') {
            const [items] = await db.query('SELECT product_id, variation_id, quantity FROM Order_Items WHERE order_id = ?', [id]);
            for (let item of items) {
                if (item.variation_id) {
                    await db.query(
                        'UPDATE Product_Variations SET stock_quantity = stock_quantity + ? WHERE id = ?',
                        [item.quantity, item.variation_id]
                    );
                } else {
                    await db.query(
                        'UPDATE Products SET stock_quantity = stock_quantity + ? WHERE id = ?',
                        [item.quantity, item.product_id]
                    );
                }
            }
        }

        res.status(200).json({ message: 'Order status updated successfully', status });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Error updating order status', error: error.message });
    }
};

// ===========================================================================
// ADMIN – Delete (cancel) an order
// ===========================================================================
exports.deleteOrder = async (req, res) => {
    const { id } = req.params;

    try {
        const [order] = await db.query('SELECT id, status FROM Orders WHERE id = ?', [id]);
        if (order.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order[0].status === 'delivered') {
            return res.status(400).json({ message: 'Cannot cancel a delivered order' });
        }

        if (order[0].status !== 'cancelled') {
            const [items] = await db.query('SELECT product_id, variation_id, quantity FROM Order_Items WHERE order_id = ?', [id]);
            for (let item of items) {
                if (item.variation_id) {
                    await db.query(
                        'UPDATE Product_Variations SET stock_quantity = stock_quantity + ? WHERE id = ?',
                        [item.quantity, item.variation_id]
                    );
                } else {
                    await db.query(
                        'UPDATE Products SET stock_quantity = stock_quantity + ? WHERE id = ?',
                        [item.quantity, item.product_id]
                    );
                }
            }
            await db.query('UPDATE Orders SET status = ? WHERE id = ?', ['cancelled', id]);
            return res.status(200).json({ message: 'Order cancelled and stock restored' });
        }

        res.status(200).json({ message: 'Order is already cancelled' });

    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({ message: 'Error cancelling order', error: error.message });
    }
};

// ===========================================================================
// ADMIN – Get order statistics
// ===========================================================================
exports.getOrderStats = async (req, res) => {
    try {
        const [total] = await db.query('SELECT COUNT(*) AS total FROM Orders');
        const [byStatus] = await db.query('SELECT status, COUNT(*) AS count FROM Orders GROUP BY status');
        const [revenue] = await db.query("SELECT SUM(total_amount) AS total_revenue FROM Orders WHERE status != 'cancelled'");

        res.status(200).json({
            total: total[0].total,
            byStatus,
            totalRevenue: revenue[0].total_revenue || 0
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
};
// ===========================================================================
// USER – Get logged-in customer's order history
// ===========================================================================
exports.getMyOrders = async (req, res) => {
    const userId = req.user.userId;

    try {
        const [orders] = await db.query(`
            SELECT 
                id,
                user_id,
                total_amount,
                shipping_address,
                status,
                created_at,
                (SELECT COUNT(*) FROM Order_Items WHERE order_id = Orders.id) AS item_count
            FROM Orders
            WHERE user_id = ?
            ORDER BY created_at DESC
        `, [userId]);

        res.status(200).json(orders);
    } catch (error) {
        console.error('Error fetching user orders:', error);
        res.status(500).json({ message: 'Error fetching your orders', error: error.message });
    }
};
const db = require('../config/db');

// 1. Get All Products (With Pagination, Search, Filtering & Sorting)
exports.getAllProducts = async (req, res) => {
    try {
        let { search, category_id, min_price, max_price, page = 1, limit = 10, sort = 'latest' } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let query = `
            SELECT p.*, c.name as category_name 
            FROM Products p 
            LEFT JOIN Categories c ON p.category_id = c.id
            WHERE 1=1
        `;
        let countQuery = `SELECT COUNT(*) as total FROM Products p WHERE 1=1`;
        const queryParams = [];
        const countParams = [];

        if (search) {
            query += ` AND p.name LIKE ?`;
            countQuery += ` AND p.name LIKE ?`;
            queryParams.push(`%${search}%`);
            countParams.push(`%${search}%`);
        }
        if (category_id) {
            query += ` AND p.category_id = ?`;
            countQuery += ` AND p.category_id = ?`;
            queryParams.push(category_id);
            countParams.push(category_id);
        }
        if (min_price) {
            query += ` AND p.price >= ?`;
            countQuery += ` AND p.price >= ?`;
            queryParams.push(min_price);
            countParams.push(min_price);
        }
        if (max_price) {
            query += ` AND p.price <= ?`;
            countQuery += ` AND p.price <= ?`;
            queryParams.push(max_price);
            countParams.push(max_price);
        }

        // Sorting logic
        if (sort === 'price_low') query += ` ORDER BY p.price ASC`;
        else if (sort === 'price_high') query += ` ORDER BY p.price DESC`;
        else if (sort === 'name') query += ` ORDER BY p.name ASC`;
        else query += ` ORDER BY p.created_at DESC`; // Default 'latest'

        // Add Pagination limits
        query += ` LIMIT ? OFFSET ?`;
        queryParams.push(limit, offset);

        const [products] = await db.query(query, queryParams);
        const [totalCountResult] = await db.query(countQuery, countParams);
        const totalProducts = totalCountResult[0].total;

        res.status(200).json({
            total: totalProducts,
            page,
            totalPages: Math.ceil(totalProducts / limit),
            products
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
};

// 2. Get a Single Product by ID (With Variations)
exports.getProductById = async (req, res) => {
    try {
        const [product] = await db.query(
            `SELECT p.*, c.name as category_name FROM Products p LEFT JOIN Categories c ON p.category_id = c.id WHERE p.id = ?`,
            [req.params.id]
        );

        if (product.length === 0) return res.status(404).json({ message: 'Product not found' });

        const [variations] = await db.query(
            'SELECT id, variation_name, variation_value, price_adjustment, stock_quantity FROM Product_Variations WHERE product_id = ?',
            [req.params.id]
        );

        const productData = product[0];
        productData.variations = variations;

        res.status(200).json(productData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching product', error: error.message });
    }
};

// 3. Create Product (Supports Variations via JSON string or array, and Transactions)
exports.createProduct = async (req, res) => {
    const { category_id, name, description, price, stock_quantity, variations } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [result] = await connection.query(
            'INSERT INTO Products (category_id, name, description, price, stock_quantity, image_url) VALUES (?, ?, ?, ?, ?, ?)',
            [category_id, name, description, price, stock_quantity || 0, image_url]
        );

        const productId = result.insertId;

        // If variations are sent (parsed from JSON if sent via form-data)
        if (variations) {
            const parsedVariations = typeof variations === 'string' ? JSON.parse(variations) : variations;
            if (Array.isArray(parsedVariations) && parsedVariations.length > 0) {
                for (const v of parsedVariations) {
                    await connection.query(
                        'INSERT INTO Product_Variations (product_id, variation_name, variation_value, price_adjustment, stock_quantity) VALUES (?, ?, ?, ?, ?)',
                        [productId, v.variation_name, v.variation_value, v.price_adjustment || 0, v.stock_quantity || 0]
                    );
                }
            }
        }

        await connection.commit();
        res.status(201).json({
            message: 'Product and variations created successfully',
            productId,
            image_url
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Error creating product', error: error.message });
    } finally {
        connection.release();
    }
};

// 4. Update Product (With Image Handling & Variations Sync)
exports.updateProduct = async (req, res) => {
    const { category_id, name, description, price, stock_quantity, variations } = req.body;
    const productId = req.params.id;
    const image_url = req.file ? `/uploads/${req.file.filename}` : undefined;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        let query = 'UPDATE Products SET category_id=?, name=?, description=?, price=?, stock_quantity=?';
        let queryParams = [category_id, name, description, price, stock_quantity];

        if (image_url !== undefined) {
            query += ', image_url=?';
            queryParams.push(image_url);
        }

        query += ' WHERE id=?';
        queryParams.push(productId);

        const [result] = await connection.query(query, queryParams);
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        // Optional: Sync variations if provided
        if (variations) {
            const parsedVariations = typeof variations === 'string' ? JSON.parse(variations) : variations;
            // Clear old variations and re-insert or update
            await connection.query('DELETE FROM Product_Variations WHERE product_id = ?', [productId]);

            if (Array.isArray(parsedVariations) && parsedVariations.length > 0) {
                for (const v of parsedVariations) {
                    await connection.query(
                        'INSERT INTO Product_Variations (product_id, variation_name, variation_value, price_adjustment, stock_quantity) VALUES (?, ?, ?, ?, ?)',
                        [productId, v.variation_name, v.variation_value, v.price_adjustment || 0, v.stock_quantity || 0]
                    );
                }
            }
        }

        await connection.commit();
        res.status(200).json({ message: 'Product updated successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Error updating product', error: error.message });
    } finally {
        connection.release();
    }
};

// 5. Delete Product (Cascades variations automatically if foreign key is set up)
exports.deleteProduct = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM Products WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });

        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting product', error: error.message });
    }
};
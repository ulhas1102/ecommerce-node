const db = require('../config/db');

// Helper to generate SEO-friendly slugs
const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
};

// Helper to build a nested category tree (Parent -> Children)
const buildCategoryTree = (categories, parentId = null) => {
    return categories
        .filter(cat => cat.parent_id === parentId)
        .map(cat => ({
            ...cat,
            children: buildCategoryTree(categories, cat.id)
        }));
};

// ===========================================================================
// GET all categories (Advanced: Tree Structure & Status Filtering)
// ===========================================================================
exports.getAllCategories = async (req, res) => {
    const { format = 'flat', includeInactive = 'false' } = req.query;

    try {
        let query = `
            SELECT 
                c.id, c.name, c.slug, c.description, c.parent_id, 
                c.image_url, c.is_active,
                COUNT(p.id) AS product_count
            FROM Categories c
            LEFT JOIN Products p ON p.category_id = c.id
        `;

        const queryParams = [];
        if (includeInactive !== 'true') {
            query += ` WHERE c.is_active = TRUE`;
        }

        query += ` GROUP BY c.id ORDER BY c.name ASC`;

        const [categories] = await db.query(query, queryParams);

        // Return a nested tree structure for the storefront, or a flat list for the admin table
        if (format === 'tree') {
            const tree = buildCategoryTree(categories);
            return res.status(200).json(tree);
        }

        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching categories', error: error.message });
    }
};

// ===========================================================================
// GET category by SLUG (Essential for Storefront URLs)
// ===========================================================================
exports.getCategoryBySlug = async (req, res) => {
    const { slug } = req.params;
    try {
        const [rows] = await db.query(
            `SELECT c.*, COUNT(p.id) AS product_count 
             FROM Categories c
             LEFT JOIN Products p ON p.category_id = c.id
             WHERE c.slug = ? AND c.is_active = TRUE
             GROUP BY c.id`,
            [slug]
        );

        if (rows.length === 0) return res.status(404).json({ message: 'Category not found' });

        res.status(200).json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching category', error: error.message });
    }
};

// ===========================================================================
// CREATE a new category
// ===========================================================================
exports.createCategory = async (req, res) => {
    const { name, description, parent_id, is_active } = req.body;
    const imageUrl = req.file ? `/uploads/categories/${req.file.filename}` : null;

    if (!name || name.trim() === '') {
        return res.status(400).json({ message: 'Category name is required' });
    }

    try {
        let slug = generateSlug(name);

        // Ensure slug is unique
        const [existingSlug] = await db.query('SELECT id FROM Categories WHERE slug = ?', [slug]);
        if (existingSlug.length > 0) {
            slug = `${slug}-${Date.now()}`; // Append timestamp to guarantee uniqueness
        }

        const [result] = await db.query(
            `INSERT INTO Categories (name, slug, description, parent_id, image_url, is_active) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                slug,
                description || null,
                parent_id || null,
                imageUrl,
                is_active !== undefined ? is_active : true
            ]
        );

        const [newCategory] = await db.query('SELECT * FROM Categories WHERE id = ?', [result.insertId]);
        res.status(201).json(newCategory[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error creating category', error: error.message });
    }
};

// ===========================================================================
// UPDATE an existing category
// ===========================================================================
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, description, parent_id, is_active } = req.body;
    const newImageUrl = req.file ? `/uploads/categories/${req.file.filename}` : undefined;

    if (!name || name.trim() === '') return res.status(400).json({ message: 'Category name is required' });
    if (parseInt(parent_id) === parseInt(id)) return res.status(400).json({ message: 'A category cannot be its own parent' });

    try {
        const [category] = await db.query('SELECT * FROM Categories WHERE id = ?', [id]);
        if (category.length === 0) return res.status(404).json({ message: 'Category not found' });

        // Update slug only if name changes
        let slug = category[0].slug;
        if (name.trim() !== category[0].name) {
            slug = generateSlug(name);
            const [duplicate] = await db.query('SELECT id FROM Categories WHERE slug = ? AND id != ?', [slug, id]);
            if (duplicate.length > 0) slug = `${slug}-${Date.now()}`;
        }

        // Keep old image if a new one isn't uploaded
        const finalImageUrl = newImageUrl !== undefined ? newImageUrl : category[0].image_url;

        await db.query(
            `UPDATE Categories 
             SET name = ?, slug = ?, description = ?, parent_id = ?, image_url = ?, is_active = ? 
             WHERE id = ?`,
            [
                name.trim(),
                slug,
                description || null,
                parent_id || null,
                finalImageUrl,
                is_active !== undefined ? is_active : category[0].is_active,
                id
            ]
        );

        const [updated] = await db.query('SELECT * FROM Categories WHERE id = ?', [id]);
        res.status(200).json(updated[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error updating category', error: error.message });
    }
};

// ===========================================================================
// DELETE a category (Checks for subcategories and products)
// ===========================================================================
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;

    try {
        // 1. Check for attached sub-categories
        const [subCategories] = await db.query('SELECT COUNT(*) AS count FROM Categories WHERE parent_id = ?', [id]);
        if (subCategories[0].count > 0) {
            return res.status(400).json({ message: `Cannot delete. Reassign or delete ${subCategories[0].count} sub-category(ies) first.` });
        }

        // 2. Check for attached products
        const [products] = await db.query('SELECT COUNT(*) AS count FROM Products WHERE category_id = ?', [id]);
        if (products[0].count > 0) {
            return res.status(400).json({ message: `Cannot delete. Used by ${products[0].count} product(s).` });
        }

        const [result] = await db.query('DELETE FROM Categories WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Category not found' });

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting category', error: error.message });
    }
};
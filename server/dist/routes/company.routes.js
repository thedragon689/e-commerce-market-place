"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_service_1 = require("../services/database.service");
const router = (0, express_1.Router)();
const authenticateCompany = async (req, res, next) => {
    try {
        const companyId = req.params.companyId;
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Token di autenticazione richiesto' });
        }
        const token = authHeader.substring(7);
        req.companyId = companyId;
        next();
    }
    catch (error) {
        res.status(401).json({ success: false, message: 'Token non valido' });
    }
};
router.get('/:companyId/products', authenticateCompany, async (req, res) => {
    try {
        const { companyId } = req.params;
        const { page = 1, limit = 10, category, search, status } = req.query;
        let query = `
      SELECT p.*, c.name as category_name, a.name as artist_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN artists a ON p.artist_id = a.id
      WHERE p.company_id = $1
    `;
        const params = [companyId];
        let paramCount = 1;
        if (category && typeof category === 'string') {
            paramCount++;
            query += ` AND p.category_id = $${paramCount}`;
            params.push(category);
        }
        if (search && typeof search === 'string') {
            paramCount++;
            query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }
        if (status && typeof status === 'string') {
            paramCount++;
            query += ` AND p.is_active = $${paramCount}`;
            params.push(status === 'active');
        }
        const offset = (Number(page) - 1) * Number(limit);
        paramCount++;
        query += ` ORDER BY p.created_at DESC LIMIT $${paramCount}`;
        params.push(Number(limit));
        paramCount++;
        query += ` OFFSET $${paramCount}`;
        params.push(offset);
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(query, params);
        let countQuery = 'SELECT COUNT(*) FROM products WHERE company_id = $1';
        const countParams = [companyId];
        if (category) {
            countQuery += ' AND category_id = $2';
            countParams.push(category);
        }
        if (search) {
            countQuery += ` AND (name ILIKE $${countParams.length + 1} OR description ILIKE $${countParams.length + 1})`;
            countParams.push(`%${search}%`);
        }
        const countResult = await db.query(countQuery, countParams);
        const total = parseInt(countResult.rows[0].count);
        res.json({
            success: true,
            data: {
                products: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit))
                }
            }
        });
    }
    catch (error) {
        console.error('Error fetching company products:', error);
        res.status(500).json({ success: false, message: 'Errore nel recupero dei prodotti' });
    }
});
router.get('/:companyId/products/:productId', authenticateCompany, async (req, res) => {
    try {
        const { companyId, productId } = req.params;
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(`
      SELECT p.*, c.name as category_name, a.name as artist_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN artists a ON p.artist_id = a.id
      WHERE p.id = $1 AND p.company_id = $2
    `, [productId, companyId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Prodotto non trovato' });
        }
        res.json({
            success: true,
            data: result.rows[0]
        });
    }
    catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ success: false, message: 'Errore nel recupero del prodotto' });
    }
});
router.post('/:companyId/products', authenticateCompany, async (req, res) => {
    try {
        const { companyId } = req.params;
        const { name, description, price, category_id, artist_id, stock_quantity, images, specifications, is_active = true } = req.body;
        if (!name || !price || !category_id) {
            return res.status(400).json({
                success: false,
                message: 'Nome, prezzo e categoria sono obbligatori'
            });
        }
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(`
      INSERT INTO products (
        name, description, price, category_id, artist_id, 
        company_id, stock_quantity, images, specifications, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [
            name, description, price, category_id, artist_id,
            companyId, stock_quantity, JSON.stringify(images || []),
            JSON.stringify(specifications || {}), is_active
        ]);
        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Prodotto creato con successo'
        });
    }
    catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ success: false, message: 'Errore nella creazione del prodotto' });
    }
});
router.put('/:companyId/products/:productId', authenticateCompany, async (req, res) => {
    try {
        const { companyId, productId } = req.params;
        const updateData = req.body;
        delete updateData.id;
        delete updateData.company_id;
        delete updateData.created_at;
        const fields = Object.keys(updateData);
        if (fields.length === 0) {
            return res.status(400).json({ success: false, message: 'Nessun campo da aggiornare' });
        }
        const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
        const values = [productId, ...fields.map(field => {
                if (field === 'images' || field === 'specifications') {
                    return JSON.stringify(updateData[field]);
                }
                return updateData[field];
            })];
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(`
      UPDATE products 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1 AND company_id = $${values.length + 1}
      RETURNING *
    `, [...values, companyId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Prodotto non trovato' });
        }
        res.json({
            success: true,
            data: result.rows[0],
            message: 'Prodotto aggiornato con successo'
        });
    }
    catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ success: false, message: 'Errore nell\'aggiornamento del prodotto' });
    }
});
router.delete('/:companyId/products/:productId', authenticateCompany, async (req, res) => {
    try {
        const { companyId, productId } = req.params;
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(`
      DELETE FROM products 
      WHERE id = $1 AND company_id = $2
      RETURNING *
    `, [productId, companyId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Prodotto non trovato' });
        }
        res.json({
            success: true,
            message: 'Prodotto eliminato con successo'
        });
    }
    catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ success: false, message: 'Errore nell\'eliminazione del prodotto' });
    }
});
router.get('/:companyId/orders', authenticateCompany, async (req, res) => {
    try {
        const { companyId } = req.params;
        const { page = 1, limit = 10, status, date_from, date_to } = req.query;
        let query = `
      SELECT o.*, u.first_name, u.last_name, u.email as customer_email,
             COUNT(oi.id) as items_count,
             SUM(oi.quantity * oi.price) as total_amount
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.company_id = $1
    `;
        const params = [companyId];
        let paramCount = 1;
        if (status) {
            paramCount++;
            query += ` AND o.status = $${paramCount}`;
            params.push(status);
        }
        if (date_from) {
            paramCount++;
            query += ` AND o.created_at >= $${paramCount}`;
            params.push(date_from);
        }
        if (date_to) {
            paramCount++;
            query += ` AND o.created_at <= $${paramCount}`;
            params.push(date_to);
        }
        query += ` GROUP BY o.id, u.first_name, u.last_name, u.email`;
        const offset = (Number(page) - 1) * Number(limit);
        paramCount++;
        query += ` ORDER BY o.created_at DESC LIMIT $${paramCount}`;
        params.push(Number(limit));
        paramCount++;
        query += ` OFFSET $${paramCount}`;
        params.push(offset);
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(query, params);
        res.json({
            success: true,
            data: {
                orders: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total: result.rows.length
                }
            }
        });
    }
    catch (error) {
        console.error('Error fetching company orders:', error);
        res.status(500).json({ success: false, message: 'Errore nel recupero degli ordini' });
    }
});
router.get('/:companyId/stats', authenticateCompany, async (req, res) => {
    try {
        const { companyId } = req.params;
        const db = database_service_1.DatabaseService.getInstance();
        const productsStats = await db.query(`
      SELECT 
        COUNT(*) as total_products,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_products,
        COUNT(CASE WHEN stock_quantity > 0 THEN 1 END) as in_stock_products,
        AVG(price) as average_price
      FROM products 
      WHERE company_id = $1
    `, [companyId]);
        const ordersStats = await db.query(`
      SELECT 
        COUNT(*) as total_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_revenue
      FROM orders 
      WHERE company_id = $1
    `, [companyId]);
        const monthlyStats = await db.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as orders_count,
        SUM(total_amount) as revenue
      FROM orders 
      WHERE company_id = $1 
        AND created_at >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
    `, [companyId]);
        res.json({
            success: true,
            data: {
                products: productsStats.rows[0],
                orders: ordersStats.rows[0],
                monthly: monthlyStats.rows
            }
        });
    }
    catch (error) {
        console.error('Error fetching company stats:', error);
        res.status(500).json({ success: false, message: 'Errore nel recupero delle statistiche' });
    }
});
router.get('/:companyId/categories', authenticateCompany, async (req, res) => {
    try {
        const { companyId } = req.params;
        const db = database_service_1.DatabaseService.getInstance();
        const result = await db.query(`
      SELECT DISTINCT c.*, COUNT(p.id) as products_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.company_id = $1
      WHERE c.seller_type = 'company' OR c.seller_type = 'all'
      GROUP BY c.id, c.name, c.slug, c.description, c.seller_type
      ORDER BY c.name
    `, [companyId]);
        res.json({
            success: true,
            data: result.rows
        });
    }
    catch (error) {
        console.error('Error fetching company categories:', error);
        res.status(500).json({ success: false, message: 'Errore nel recupero delle categorie' });
    }
});
exports.default = router;
//# sourceMappingURL=company.routes.js.map
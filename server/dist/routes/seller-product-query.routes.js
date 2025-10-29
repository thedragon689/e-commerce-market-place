"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeSellerProductQueryRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const discount_service_1 = require("../services/discount.service");
const router = (0, express_1.Router)();
let pool;
const initializeSellerProductQueryRoutes = (postgresPool) => {
    pool = postgresPool;
    return router;
};
exports.initializeSellerProductQueryRoutes = initializeSellerProductQueryRoutes;
router.get('/products', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const isSeller = user.role === 'company' || user.role === 'casual_seller';
        if (!isSeller) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Only sellers can query their products'
            });
        }
        const { sort_by = 'created_at', sort_order = 'desc', min_price, max_price, category, status, search, page = 1, limit = 20 } = req.query;
        const validSortFields = ['created_at', 'updated_at', 'price', 'name'];
        const sortBy = validSortFields.includes(sort_by) ? sort_by : 'created_at';
        const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';
        let query = `
      SELECT 
        p.*,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
        const params = [];
        let paramCount = 1;
        if (user.role === 'company') {
            query += ` AND p.company_id = $${paramCount}`;
            params.push(user.id);
            paramCount++;
        }
        else if (user.role === 'casual_seller') {
            query += ` AND p.seller_id = $${paramCount}`;
            params.push(user.id);
            paramCount++;
        }
        if (min_price) {
            query += ` AND p.price >= $${paramCount}`;
            params.push(parseFloat(min_price));
            paramCount++;
        }
        if (max_price) {
            query += ` AND p.price <= $${paramCount}`;
            params.push(parseFloat(max_price));
            paramCount++;
        }
        if (category) {
            query += ` AND p.category_id = $${paramCount}`;
            params.push(category);
            paramCount++;
        }
        if (status) {
            query += ` AND p.status = $${paramCount}`;
            params.push(status);
            paramCount++;
        }
        else {
            query += ` AND p.status = 'active'`;
        }
        if (search) {
            query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
            params.push(`%${search}%`, `%${search}%`);
            paramCount += 2;
        }
        query += ` ORDER BY p.${sortBy} ${sortDirection}`;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(parseInt(limit), offset);
        const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) FROM')
            .replace(/ORDER BY[\s\S]*?$/, '');
        const [productsResult, countResult] = await Promise.all([
            pool.query(query, params),
            pool.query(countQuery, params.slice(0, -2))
        ]);
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const productsWithDiscounts = await Promise.all(productsResult.rows.map(async (product) => {
            const discount = await discountService.getApplicableDiscount(product.id);
            if (discount) {
                const calculation = await discountService.calculateDiscountedPrice(product.id, parseFloat(product.price));
                return {
                    ...product,
                    discount: calculation.discount,
                    original_price: product.price,
                    discounted_price: calculation.discountedPrice,
                    discount_amount: calculation.discountAmount
                };
            }
            return product;
        }));
        res.json({
            success: true,
            data: {
                products: productsWithDiscounts,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: parseInt(countResult.rows[0].count),
                    pages: Math.ceil(parseInt(countResult.rows[0].count) / parseInt(limit))
                },
                filters: {
                    sort_by: sortBy,
                    sort_order: sort_order,
                    min_price,
                    max_price,
                    category,
                    status,
                    search
                }
            }
        });
    }
    catch (error) {
        console.error('Error querying products:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/products/stats', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const isSeller = user.role === 'company' || user.role === 'casual_seller';
        if (!isSeller) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        const sellerField = user.role === 'company' ? 'company_id' : 'seller_id';
        const statsQuery = `
      SELECT 
        COUNT(*) as total_products,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_products,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_products,
        SUM(CASE WHEN stock_quantity = 0 OR stock_quantity < min_stock THEN 1 ELSE 0 END) as low_stock,
        AVG(price) as average_price,
        MIN(price) as min_price,
        MAX(price) as max_price,
        SUM(price * stock_quantity) as total_inventory_value
      FROM products
      WHERE ${sellerField} = $1
    `;
        const result = await pool.query(statsQuery, [user.id]);
        res.json({
            success: true,
            data: {
                stats: result.rows[0]
            }
        });
    }
    catch (error) {
        console.error('Error retrieving product stats:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/products/categories', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const isSeller = user.role === 'company' || user.role === 'casual_seller';
        if (!isSeller) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        const sellerField = user.role === 'company' ? 'company_id' : 'seller_id';
        const query = `
      SELECT 
        c.name as category_name,
        c.id as category_id,
        COUNT(p.id) as product_count,
        AVG(p.price) as average_price,
        MIN(p.price) as min_price,
        MAX(p.price) as max_price
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.${sellerField} = $1
      GROUP BY c.name, c.id
      ORDER BY product_count DESC
    `;
        const result = await pool.query(query, [user.id]);
        res.json({
            success: true,
            data: {
                categories: result.rows
            }
        });
    }
    catch (error) {
        console.error('Error retrieving products by category:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=seller-product-query.routes.js.map
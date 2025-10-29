"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDiscountRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const discount_service_1 = require("../services/discount.service");
const router = (0, express_1.Router)();
let pool;
const initializeDiscountRoutes = (postgresPool) => {
    pool = postgresPool;
    return router;
};
exports.initializeDiscountRoutes = initializeDiscountRoutes;
router.post('/product', auth_middleware_1.authMiddleware, async (req, res) => {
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
                message: 'Only sellers can create discounts'
            });
        }
        const { product_id, discount_type, discount_value, start_date, end_date, minimum_purchase_amount, maximum_discount_amount, usage_limit, campaign_name, campaign_description, promotion_code } = req.body;
        if (!product_id || !discount_type || !discount_value || !start_date || !end_date) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const discount = await discountService.createProductDiscount({
            product_id,
            discount_type,
            discount_value,
            is_black_friday: false,
            is_active: true,
            start_date: new Date(start_date),
            end_date: new Date(end_date),
            minimum_purchase_amount,
            maximum_discount_amount,
            usage_limit,
            campaign_name,
            campaign_description,
            promotion_code,
            created_by: user.id,
            seller_type: user.role === 'company' ? 'company' : 'casual_seller'
        });
        res.status(201).json({
            success: true,
            message: 'Discount created successfully',
            data: { discount }
        });
    }
    catch (error) {
        console.error('Error creating discount:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/black-friday', auth_middleware_1.authMiddleware, async (req, res) => {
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
                message: 'Only sellers can create Black Friday discounts'
            });
        }
        const { product_id, discount_value, start_date, end_date, bf_deal_type = 'all_day', promotion_code, usage_limit } = req.body;
        if (!product_id || !discount_value || !start_date || !end_date) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const discount = await discountService.createBlackFridayDiscount(product_id, discount_value, new Date(start_date), new Date(end_date), user.id, user.role === 'company' ? 'company' : 'casual_seller', {
            bf_deal_type,
            promotion_code,
            usage_limit,
            campaignName: `Black Friday ${new Date().getFullYear()}`
        });
        res.status(201).json({
            success: true,
            message: 'Black Friday discount created successfully',
            data: { discount }
        });
    }
    catch (error) {
        console.error('Error creating Black Friday discount:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/my-discounts', auth_middleware_1.authMiddleware, async (req, res) => {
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
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const discounts = await discountService.getSellerDiscounts(user.id, user.role === 'company' ? 'company' : 'casual_seller', req.query.include_inactive === 'true');
        res.json({
            success: true,
            data: { discounts }
        });
    }
    catch (error) {
        console.error('Error retrieving discounts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/product/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const discounts = await discountService.getProductDiscounts(productId);
        res.json({
            success: true,
            data: { discounts }
        });
    }
    catch (error) {
        console.error('Error retrieving product discounts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.put('/:discountId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { discountId } = req.params;
        const user = req.user;
        const updates = req.body;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const discount = await discountService.updateDiscount(discountId, updates);
        res.json({
            success: true,
            message: 'Discount updated successfully',
            data: { discount }
        });
    }
    catch (error) {
        console.error('Error updating discount:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.delete('/:discountId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { discountId } = req.params;
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        await discountService.deleteDiscount(discountId);
        res.json({
            success: true,
            message: 'Discount deleted successfully'
        });
    }
    catch (error) {
        console.error('Error deleting discount:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/black-friday/stats', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const user = req.user;
        const year = req.query.year ? parseInt(req.query.year) : undefined;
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
        const discountService = discount_service_1.DiscountService.getInstance(pool);
        const stats = await discountService.getBlackFridayStats(user.id, user.role === 'company' ? 'company' : 'casual_seller', year);
        res.json({
            success: true,
            data: { stats }
        });
    }
    catch (error) {
        console.error('Error retrieving Black Friday stats:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=discount.routes.js.map
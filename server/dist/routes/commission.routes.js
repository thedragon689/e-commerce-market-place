"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeCommissionRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
let commissionService;
const initializeCommissionRoutes = (service) => {
    commissionService = service;
    return router;
};
exports.initializeCommissionRoutes = initializeCommissionRoutes;
router.get('/tiers', (req, res) => {
    try {
        const tiers = commissionService.getAvailableTiers();
        res.json({
            success: true,
            data: { tiers }
        });
    }
    catch (error) {
        console.error('Error fetching tiers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching tiers'
        });
    }
});
router.get('/category-commissions', (req, res) => {
    try {
        const commissions = commissionService.getCategoryCommissions();
        res.json({
            success: true,
            data: { commissions }
        });
    }
    catch (error) {
        console.error('Error fetching category commissions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching category commissions'
        });
    }
});
router.post('/calculate', (req, res) => {
    try {
        const { tierId, categoryId, productPrice } = req.body;
        if (!tierId || !categoryId || !productPrice) {
            return res.status(400).json({
                success: false,
                message: 'Tier ID, category ID, and product price are required'
            });
        }
        const commission = commissionService.calculateOrderCommission(tierId, categoryId, productPrice);
        res.json({
            success: true,
            data: { commission }
        });
    }
    catch (error) {
        console.error('Error calculating commission:', error);
        res.status(500).json({
            success: false,
            message: 'Error calculating commission'
        });
    }
});
router.post('/create', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { orderId, sellerId, sellerType, productId, categoryId, productPrice, quantity, tierId = 'casual_seller' } = req.body;
        if (!orderId || !sellerId || !productId || !categoryId || !productPrice || !quantity) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        const commission = await commissionService.createOrderCommission(orderId, sellerId, sellerType, productId, categoryId, productPrice, quantity, tierId);
        res.status(201).json({
            success: true,
            message: 'Commission created successfully',
            data: { commission }
        });
    }
    catch (error) {
        console.error('Error creating commission:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating commission'
        });
    }
});
router.put('/:commissionId/approve', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { commissionId } = req.params;
        const commission = await commissionService.approveCommission(commissionId);
        res.json({
            success: true,
            message: 'Commission approved successfully',
            data: { commission }
        });
    }
    catch (error) {
        console.error('Error approving commission:', error);
        res.status(500).json({
            success: false,
            message: 'Error approving commission'
        });
    }
});
router.put('/:commissionId/pay', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { commissionId } = req.params;
        const { paymentDate } = req.body;
        const commission = await commissionService.markCommissionPaid(commissionId, paymentDate ? new Date(paymentDate) : undefined);
        res.json({
            success: true,
            message: 'Commission marked as paid',
            data: { commission }
        });
    }
    catch (error) {
        console.error('Error marking commission paid:', error);
        res.status(500).json({
            success: false,
            message: 'Error marking commission paid'
        });
    }
});
router.put('/:commissionId/refund', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { commissionId } = req.params;
        const commission = await commissionService.refundCommission(commissionId);
        res.json({
            success: true,
            message: 'Commission refunded successfully',
            data: { commission }
        });
    }
    catch (error) {
        console.error('Error refunding commission:', error);
        res.status(500).json({
            success: false,
            message: 'Error refunding commission'
        });
    }
});
router.get('/earnings/:sellerId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { sellerId } = req.params;
        const { period = 'all_time' } = req.query;
        const earnings = await commissionService.getSellerEarnings(sellerId, period);
        res.json({
            success: true,
            data: { earnings }
        });
    }
    catch (error) {
        console.error('Error fetching earnings:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching earnings'
        });
    }
});
router.get('/seller/:sellerId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { sellerId } = req.params;
        const { status } = req.query;
        const commissions = await commissionService.getSellerCommissions(sellerId, status);
        res.json({
            success: true,
            data: { commissions }
        });
    }
    catch (error) {
        console.error('Error fetching commissions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching commissions'
        });
    }
});
exports.default = router;
//# sourceMappingURL=commission.routes.js.map
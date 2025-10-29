"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializePaymentTrackingRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const auth_middleware_2 = require("../middlewares/auth.middleware");
const payment_tracking_service_1 = require("../services/payment-tracking.service");
const router = (0, express_1.Router)();
let pool;
const initializePaymentTrackingRoutes = (postgresPool) => {
    pool = postgresPool;
    return router;
};
exports.initializePaymentTrackingRoutes = initializePaymentTrackingRoutes;
router.get('/:transactionId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { transactionId } = req.params;
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const trackingService = payment_tracking_service_1.PaymentTrackingService.getInstance(pool);
        const tracking = await trackingService.getTransactionTracking(transactionId);
        res.json({
            success: true,
            data: { tracking }
        });
    }
    catch (error) {
        console.error('Error retrieving payment tracking:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/statistics/overview', auth_middleware_1.authMiddleware, auth_middleware_2.requireAdmin, async (req, res) => {
    try {
        const trackingService = payment_tracking_service_1.PaymentTrackingService.getInstance(pool);
        const statistics = await trackingService.getPaymentStatistics();
        res.json({
            success: true,
            data: { statistics }
        });
    }
    catch (error) {
        console.error('Error retrieving payment statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/statistics/by-method', auth_middleware_1.authMiddleware, auth_middleware_2.requireAdmin, async (req, res) => {
    try {
        const trackingService = payment_tracking_service_1.PaymentTrackingService.getInstance(pool);
        const stats = await trackingService.getTransactionsByPaymentMethod();
        res.json({
            success: true,
            data: { payment_methods: stats }
        });
    }
    catch (error) {
        console.error('Error retrieving payment method statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/manual-check', auth_middleware_1.authMiddleware, auth_middleware_2.requireAdmin, async (req, res) => {
    try {
        const trackingService = payment_tracking_service_1.PaymentTrackingService.getInstance(pool);
        await trackingService.processBankTransfersCheck();
        res.json({
            success: true,
            message: 'Manual bank transfers check completed'
        });
    }
    catch (error) {
        console.error('Error in manual check:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=payment-tracking.routes.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeReturnRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
let returnService;
const initializeReturnRoutes = (service) => {
    returnService = service;
    return router;
};
exports.initializeReturnRoutes = initializeReturnRoutes;
router.post('/', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { orderId, orderItemId, sellerId, productId, reason, quantity, originalPrice, reasonDetails } = req.body;
        const userId = req.user.id;
        if (!orderId || !orderItemId || !sellerId || !productId || !reason || !quantity || !originalPrice) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        const returnRequest = await returnService.createReturnRequest(orderId, userId, sellerId, productId, orderItemId, reason, quantity, originalPrice, reasonDetails);
        res.status(201).json({
            success: true,
            message: 'Return request created successfully',
            data: { returnRequest }
        });
    }
    catch (error) {
        console.error('Error creating return request:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error creating return request'
        });
    }
});
router.put('/:returnId/approve', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { returnId } = req.params;
        const { sellerNotes, shippingLabel } = req.body;
        const sellerId = req.user.id;
        const returnRequest = await returnService.approveReturn(returnId, sellerId, sellerNotes, shippingLabel);
        res.json({
            success: true,
            message: 'Return request approved',
            data: { returnRequest }
        });
    }
    catch (error) {
        console.error('Error approving return:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error approving return request'
        });
    }
});
router.put('/:returnId/reject', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { returnId } = req.params;
        const { reason } = req.body;
        const sellerId = req.user.id;
        const returnRequest = await returnService.rejectReturn(returnId, sellerId, reason);
        res.json({
            success: true,
            message: 'Return request rejected',
            data: { returnRequest }
        });
    }
    catch (error) {
        console.error('Error rejecting return:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error rejecting return request'
        });
    }
});
router.put('/:returnId/process', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { returnId } = req.params;
        const adminId = req.user.id;
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }
        const returnRequest = await returnService.processRefund(returnId, adminId);
        res.json({
            success: true,
            message: 'Refund processed successfully',
            data: { returnRequest }
        });
    }
    catch (error) {
        console.error('Error processing refund:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error processing refund'
        });
    }
});
router.get('/user', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { status } = req.query;
        const returns = await returnService.getUserReturns(userId, status);
        res.json({
            success: true,
            data: { returns }
        });
    }
    catch (error) {
        console.error('Error fetching user returns:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user returns'
        });
    }
});
router.get('/seller', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { status } = req.query;
        const returns = await returnService.getSellerReturns(sellerId, status);
        res.json({
            success: true,
            data: { returns }
        });
    }
    catch (error) {
        console.error('Error fetching seller returns:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching seller returns'
        });
    }
});
exports.default = router;
//# sourceMappingURL=return.routes.js.map
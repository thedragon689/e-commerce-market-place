"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeNotificationRoutes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const notification_service_1 = require("../services/notification.service");
const router = (0, express_1.Router)();
let pool;
const initializeNotificationRoutes = (postgresPool) => {
    pool = postgresPool;
    return router;
};
exports.initializeNotificationRoutes = initializeNotificationRoutes;
router.get('/', auth_middleware_1.authMiddleware, async (req, res) => {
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
                message: 'Access denied. Only sellers can view notifications'
            });
        }
        const sellerId = user.id;
        const sellerType = user.role === 'company' ? 'company' : 'casual_seller';
        const includeRead = req.query.include_read === 'true';
        const notificationService = notification_service_1.NotificationService.getInstance(pool);
        const notifications = await notificationService.getSellerNotifications(sellerId, sellerType, includeRead);
        res.json({
            success: true,
            data: {
                notifications: notifications.map(n => ({
                    id: n.id,
                    notification_type: n.notification_type,
                    title: n.title,
                    message: n.message,
                    related_order_id: n.related_order_id,
                    related_product_id: n.related_product_id,
                    is_read: n.is_read,
                    priority: n.priority,
                    created_at: n.created_at,
                    read_at: n.read_at
                }))
            }
        });
    }
    catch (error) {
        console.error('Error retrieving notifications:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/unread-count', auth_middleware_1.authMiddleware, async (req, res) => {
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
        const sellerId = user.id;
        const sellerType = user.role === 'company' ? 'company' : 'casual_seller';
        const notificationService = notification_service_1.NotificationService.getInstance(pool);
        const count = await notificationService.getUnreadCount(sellerId, sellerType);
        res.json({
            success: true,
            data: { unread_count: count }
        });
    }
    catch (error) {
        console.error('Error retrieving unread count:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.put('/:notificationId/read', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { notificationId } = req.params;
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
        const notificationService = notification_service_1.NotificationService.getInstance(pool);
        await notificationService.markAsRead(notificationId);
        res.json({
            success: true,
            message: 'Notification marked as read'
        });
    }
    catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.put('/read-all', auth_middleware_1.authMiddleware, async (req, res) => {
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
        const sellerId = user.id;
        const sellerType = user.role === 'company' ? 'company' : 'casual_seller';
        const notificationService = notification_service_1.NotificationService.getInstance(pool);
        await notificationService.markAllAsRead(sellerId, sellerType);
        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    }
    catch (error) {
        console.error('Error marking all notifications as read:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.delete('/:notificationId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { notificationId } = req.params;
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
        const notificationService = notification_service_1.NotificationService.getInstance(pool);
        await notificationService.deleteNotification(notificationId);
        res.json({
            success: true,
            message: 'Notification deleted'
        });
    }
    catch (error) {
        console.error('Error deleting notification:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=notification.routes.js.map
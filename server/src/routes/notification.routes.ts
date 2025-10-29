import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { Pool } from 'pg';
import { NotificationService } from '../services/notification.service';

const router = Router();

let pool: Pool;

export const initializeNotificationRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  return router;
};

/**
 * GET /api/notifications
 * Ottieni tutte le notifiche del venditore autenticato
 */
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Verifica se è un venditore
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

    const notificationService = NotificationService.getInstance(pool);
    const notifications = await notificationService.getSellerNotifications(
      sellerId,
      sellerType,
      includeRead
    );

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
  } catch (error) {
    console.error('Error retrieving notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/notifications/unread-count
 * Ottieni il numero di notifiche non lette
 */
router.get('/unread-count', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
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

    const notificationService = NotificationService.getInstance(pool);
    const count = await notificationService.getUnreadCount(sellerId, sellerType);

    res.json({
      success: true,
      data: { unread_count: count }
    });
  } catch (error) {
    console.error('Error retrieving unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * PUT /api/notifications/:notificationId/read
 * Segna una notifica come letta
 */
router.put('/:notificationId/read', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const user = (req as any).user;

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

    const notificationService = NotificationService.getInstance(pool);
    await notificationService.markAsRead(notificationId);

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * PUT /api/notifications/read-all
 * Segna tutte le notifiche come lette
 */
router.put('/read-all', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;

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

    const notificationService = NotificationService.getInstance(pool);
    await notificationService.markAllAsRead(sellerId, sellerType);

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * DELETE /api/notifications/:notificationId
 * Elimina una notifica
 */
router.delete('/:notificationId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const user = (req as any).user;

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

    const notificationService = NotificationService.getInstance(pool);
    await notificationService.deleteNotification(notificationId);

    res.json({
      success: true,
      message: 'Notification deleted'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;


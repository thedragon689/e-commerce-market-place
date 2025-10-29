"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const uuid_1 = require("uuid");
const nodemailer_1 = __importDefault(require("nodemailer"));
class NotificationService {
    constructor(pool) {
        this.pool = pool;
        this.emailTransporter = nodemailer_1.default.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER || '',
                pass: process.env.SMTP_PASS || ''
            }
        });
    }
    static getInstance(pool) {
        if (!NotificationService.instance && pool) {
            NotificationService.instance = new NotificationService(pool);
        }
        return NotificationService.instance;
    }
    async createNotification(sellerId, sellerType, notificationType, title, message, relatedOrderId, relatedProductId, priority = 0) {
        try {
            const notificationId = (0, uuid_1.v4)();
            const result = await this.pool.query(`INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id, related_product_id,
          is_read, priority, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)
        RETURNING *`, [
                notificationId,
                sellerId,
                sellerType,
                notificationType,
                title,
                message,
                relatedOrderId,
                relatedProductId,
                false,
                priority
            ]);
            const notification = result.rows[0];
            if (priority >= 1) {
                await this.sendEmailNotification(notification);
            }
            return notification;
        }
        catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }
    async notifyNewOrder(sellerId, sellerType, orderId, orderNumber, totalAmount, buyerName) {
        const title = `Nuovo Ordine Ricevuto: ${orderNumber}`;
        const message = `Hai ricevuto un nuovo ordine da ${buyerName} per un totale di €${totalAmount.toFixed(2)}.`;
        const notification = await this.createNotification(sellerId, sellerType, 'new_order', title, message, orderId, undefined, 2);
        await this.sendEmailNotification(notification);
        return notification;
    }
    async notifyPaymentReceived(sellerId, sellerType, orderId, amount, paymentMethod) {
        const title = `Pagamento Ricevuto: €${amount.toFixed(2)}`;
        const message = `Hai ricevuto un pagamento di €${amount.toFixed(2)} tramite ${paymentMethod}.`;
        const notification = await this.createNotification(sellerId, sellerType, 'payment_received', title, message, orderId, undefined, 2);
        await this.sendEmailNotification(notification);
        return notification;
    }
    async notifyOrderStatusChanged(sellerId, sellerType, orderId, newStatus) {
        const title = `Stato Ordine Aggiornato`;
        const message = `Lo stato del tuo ordine è stato aggiornato a: ${newStatus}`;
        return await this.createNotification(sellerId, sellerType, 'order_status_changed', title, message, orderId, undefined, 0);
    }
    async sendEmailNotification(notification) {
        try {
            const emailResult = await this.pool.query(`SELECT email FROM ${notification.seller_type === 'company' ? 'companies' : 'casual_sellers'} WHERE id = $1`, [notification.seller_id]);
            if (emailResult.rows.length === 0) {
                console.error('Seller not found for notification');
                return;
            }
            const sellerEmail = emailResult.rows[0].email;
            const mailOptions = {
                from: process.env.FROM_EMAIL || 'noreply@hartisthub.com',
                to: sellerEmail,
                subject: notification.title,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">HARTIST HUB</h1>
            </div>
            <div style="padding: 20px; background: #f9f9f9;">
              <h2 style="color: #333;">${notification.title}</h2>
              <p style="color: #666; line-height: 1.6;">${notification.message}</p>
              ${notification.related_order_id ? `<p style="color: #666;"><strong>Ordine ID:</strong> ${notification.related_order_id}</p>` : ''}
              <div style="margin-top: 20px; padding: 15px; background: white; border-left: 4px solid #667eea;">
                <p style="margin: 0; color: #666; font-size: 14px;">
                  Vai su <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/${notification.seller_type === 'company' ? 'company' : 'casual-seller'}" style="color: #667eea;">la tua dashboard</a> per maggiori dettagli.
                </p>
              </div>
            </div>
            <div style="background: #f1f1f1; padding: 15px; text-align: center;">
              <p style="margin: 0; color: #999; font-size: 12px;">
                © 2024 HARTIST HUB. Tutti i diritti riservati.
              </p>
            </div>
          </div>
        `
            };
            await this.emailTransporter.sendMail(mailOptions);
            console.log(`Email notification sent to ${sellerEmail}`);
        }
        catch (error) {
            console.error('Error sending email notification:', error);
        }
    }
    async getSellerNotifications(sellerId, sellerType, includeRead = true) {
        const query = includeRead
            ? 'SELECT * FROM seller_notifications WHERE seller_id = $1 AND seller_type = $2 ORDER BY created_at DESC'
            : 'SELECT * FROM seller_notifications WHERE seller_id = $1 AND seller_type = $2 AND is_read = FALSE ORDER BY created_at DESC';
        const result = await this.pool.query(query, [sellerId, sellerType]);
        return result.rows;
    }
    async getUnreadCount(sellerId, sellerType) {
        const result = await this.pool.query('SELECT COUNT(*) as count FROM seller_notifications WHERE seller_id = $1 AND seller_type = $2 AND is_read = FALSE', [sellerId, sellerType]);
        return parseInt(result.rows[0].count);
    }
    async markAsRead(notificationId) {
        await this.pool.query('UPDATE seller_notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE id = $1', [notificationId]);
    }
    async markAllAsRead(sellerId, sellerType) {
        await this.pool.query('UPDATE seller_notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE seller_id = $1 AND seller_type = $2', [sellerId, sellerType]);
    }
    async deleteNotification(notificationId) {
        await this.pool.query('DELETE FROM seller_notifications WHERE id = $1', [notificationId]);
    }
}
exports.NotificationService = NotificationService;
//# sourceMappingURL=notification.service.js.map
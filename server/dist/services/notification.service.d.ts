import { Pool } from 'pg';
export interface Notification {
    id: string;
    seller_id: string;
    seller_type: 'company' | 'casual_seller';
    notification_type: 'new_order' | 'payment_received' | 'order_status_changed' | 'product_approved' | 'product_rejected' | 'review_received';
    title: string;
    message: string;
    related_order_id?: string;
    related_product_id?: string;
    is_read: boolean;
    read_at?: Date;
    priority: number;
    created_at: Date;
}
export declare class NotificationService {
    private pool;
    private emailTransporter;
    private static instance;
    private constructor();
    static getInstance(pool?: Pool): NotificationService;
    createNotification(sellerId: string, sellerType: 'company' | 'casual_seller', notificationType: Notification['notification_type'], title: string, message: string, relatedOrderId?: string, relatedProductId?: string, priority?: number): Promise<Notification>;
    notifyNewOrder(sellerId: string, sellerType: 'company' | 'casual_seller', orderId: string, orderNumber: string, totalAmount: number, buyerName: string): Promise<Notification>;
    notifyPaymentReceived(sellerId: string, sellerType: 'company' | 'casual_seller', orderId: string, amount: number, paymentMethod: string): Promise<Notification>;
    notifyOrderStatusChanged(sellerId: string, sellerType: 'company' | 'casual_seller', orderId: string, newStatus: string): Promise<Notification>;
    private sendEmailNotification;
    getSellerNotifications(sellerId: string, sellerType: 'company' | 'casual_seller', includeRead?: boolean): Promise<Notification[]>;
    getUnreadCount(sellerId: string, sellerType: 'company' | 'casual_seller'): Promise<number>;
    markAsRead(notificationId: string): Promise<void>;
    markAllAsRead(sellerId: string, sellerType: 'company' | 'casual_seller'): Promise<void>;
    deleteNotification(notificationId: string): Promise<void>;
}
//# sourceMappingURL=notification.service.d.ts.map
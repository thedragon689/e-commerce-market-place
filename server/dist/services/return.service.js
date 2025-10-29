"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnService = void 0;
const uuid_1 = require("uuid");
class ReturnService {
    constructor(pool) {
        this.pool = pool;
    }
    static getInstance(pool) {
        if (!ReturnService.instance && pool) {
            ReturnService.instance = new ReturnService(pool);
        }
        return ReturnService.instance;
    }
    async createReturnRequest(orderId, userId, sellerId, productId, orderItemId, reason, quantity, originalPrice, reasonDetails) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const orderResult = await client.query('SELECT status, created_at FROM orders WHERE id = $1 AND user_id = $2', [orderId, userId]);
            if (orderResult.rows.length === 0) {
                throw new Error('Order not found or not owned by user');
            }
            const order = orderResult.rows[0];
            const orderDate = new Date(order.created_at);
            const daysSinceOrder = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24);
            if (daysSinceOrder > 30) {
                throw new Error('Return request must be made within 30 days of delivery');
            }
            const refundAmount = originalPrice * quantity;
            const returnId = (0, uuid_1.v4)();
            const query = `
        INSERT INTO return_requests (
          id, order_id, order_item_id, user_id, seller_id, product_id,
          reason, reason_details, status, quantity,
          original_price, refund_amount, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
            const result = await client.query(query, [
                returnId,
                orderId,
                orderItemId,
                userId,
                sellerId,
                productId,
                reason,
                reasonDetails,
                'pending',
                quantity,
                originalPrice,
                refundAmount
            ]);
            await client.query('COMMIT');
            await this.notifySellerReturnRequest(returnId, sellerId, orderId);
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error creating return request:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async approveReturn(returnId, sellerId, sellerNotes, shippingLabel) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const returnResult = await client.query('SELECT * FROM return_requests WHERE id = $1 AND seller_id = $2', [returnId, sellerId]);
            if (returnResult.rows.length === 0) {
                throw new Error('Return request not found or not owned by seller');
            }
            const query = `
        UPDATE return_requests 
        SET status = 'approved',
            approved_at = CURRENT_TIMESTAMP,
            seller_notes = $1,
            return_shipping_label = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
            const result = await client.query(query, [
                sellerNotes,
                shippingLabel,
                returnId
            ]);
            await client.query('COMMIT');
            const returnRequest = result.rows[0];
            await this.notifyUserReturnApproved(returnRequest);
            return returnRequest;
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error approving return:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async rejectReturn(returnId, sellerId, reason) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE return_requests 
        SET status = 'rejected',
            seller_notes = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND seller_id = $3
        RETURNING *
      `;
            const result = await client.query(query, [reason, returnId, sellerId]);
            if (result.rows.length === 0) {
                throw new Error('Return request not found or not owned by seller');
            }
            await client.query('COMMIT');
            const returnRequest = result.rows[0];
            await this.notifyUserReturnRejected(returnRequest);
            return returnRequest;
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error rejecting return:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async processRefund(returnId, adminId) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const returnQuery = await client.query('SELECT * FROM return_requests WHERE id = $1', [returnId]);
            if (returnQuery.rows.length === 0) {
                throw new Error('Return request not found');
            }
            const returnRequest = returnQuery.rows[0];
            if (returnRequest.status !== 'approved') {
                throw new Error('Return must be approved before processing refund');
            }
            const query = `
        UPDATE return_requests 
        SET status = 'completed',
            completed_at = CURRENT_TIMESTAMP,
            admin_notes = CONCAT(COALESCE(admin_notes, ''), '\nProcessed by: ', $1),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
            const result = await client.query(query, [adminId, returnId]);
            await client.query('COMMIT');
            await this.executeRefund(returnRequest);
            await this.notifyUserRefundProcessed(result.rows[0]);
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error processing refund:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async getSellerReturns(sellerId, status) {
        let query = 'SELECT * FROM return_requests WHERE seller_id = $1';
        const params = [sellerId];
        if (status) {
            query += ' AND status = $2';
            params.push(status);
        }
        query += ' ORDER BY created_at DESC';
        const result = await this.pool.query(query, params);
        return result.rows;
    }
    async getUserReturns(userId, status) {
        let query = 'SELECT * FROM return_requests WHERE user_id = $1';
        const params = [userId];
        if (status) {
            query += ' AND status = $2';
            params.push(status);
        }
        query += ' ORDER BY created_at DESC';
        const result = await this.pool.query(query, params);
        return result.rows;
    }
    async executeRefund(returnRequest) {
        console.log(`Processing refund of €${returnRequest.refund_amount} for return ${returnRequest.id}`);
    }
    async notifySellerReturnRequest(returnId, sellerId, orderId) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                sellerId,
                'casual_seller',
                'return_requested',
                'Nuova Richiesta di Reso',
                `Hai ricevuto una richiesta di reso per l'ordine ${orderId}.`,
                orderId
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating seller notification:', error);
        }
    }
    async notifyUserReturnApproved(returnRequest) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                returnRequest.user_id,
                'return_approved',
                'Reso Approvato',
                `La tua richiesta di reso per l'ordine ${returnRequest.order_id} è stata approvata.`
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating user notification:', error);
        }
    }
    async notifyUserReturnRejected(returnRequest) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                returnRequest.user_id,
                'return_rejected',
                'Reso Rifiutato',
                `La tua richiesta di reso per l'ordine ${returnRequest.order_id} è stata rifiutata: ${returnRequest.seller_notes}`
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating user notification:', error);
        }
    }
    async notifyUserRefundProcessed(returnRequest) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO user_notifications (
          id, user_id, type, title, message, is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                returnRequest.user_id,
                'refund_processed',
                'Rimborso Processato',
                `Il tuo rimborso di €${returnRequest.refund_amount.toFixed(2)} è stato processato.`
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating user notification:', error);
        }
    }
}
exports.ReturnService = ReturnService;
//# sourceMappingURL=return.service.js.map
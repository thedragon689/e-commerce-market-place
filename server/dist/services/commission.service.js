"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommissionService = void 0;
const uuid_1 = require("uuid");
const commissionStructure_1 = require("../../../lib/commissionStructure");
class CommissionService {
    constructor(pool) {
        this.pool = pool;
    }
    static getInstance(pool) {
        if (!CommissionService.instance && pool) {
            CommissionService.instance = new CommissionService(pool);
        }
        return CommissionService.instance;
    }
    async createOrderCommission(orderId, sellerId, sellerType, productId, categoryId, productPrice, quantity, tierId = 'casual_seller') {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const commissionData = (0, commissionStructure_1.calculateCommission)(tierId, categoryId, productPrice);
            const commissionId = (0, uuid_1.v4)();
            const query = `
        INSERT INTO order_commissions (
          id, order_id, seller_id, seller_type, tier_id, category_id,
          product_id, product_price, quantity, commission_percent,
          commission_amount, platform_fee, net_amount,
          applied_tier, applied_category, status,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
            const result = await client.query(query, [
                commissionId,
                orderId,
                sellerId,
                sellerType,
                tierId,
                categoryId,
                productId,
                productPrice,
                quantity,
                commissionData.commissionPercent,
                commissionData.commissionAmount * quantity,
                commissionData.commissionAmount * quantity,
                commissionData.netAmount * quantity,
                JSON.stringify(commissionData.appliedTier),
                JSON.stringify(commissionData.appliedCategory),
                'pending'
            ]);
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error creating order commission:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async approveCommission(commissionId) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE order_commissions 
        SET status = 'approved',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
            const result = await client.query(query, [commissionId]);
            if (result.rows.length === 0) {
                throw new Error('Commission not found');
            }
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error approving commission:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async markCommissionPaid(commissionId, paymentDate = new Date()) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE order_commissions 
        SET status = 'paid',
            payment_date = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
            const result = await client.query(query, [paymentDate, commissionId]);
            if (result.rows.length === 0) {
                throw new Error('Commission not found');
            }
            await client.query('COMMIT');
            const commission = result.rows[0];
            await this.notifySellerEarningPaid(commission);
            return commission;
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error marking commission paid:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async refundCommission(commissionId) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE order_commissions 
        SET status = 'refunded',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
            const result = await client.query(query, [commissionId]);
            if (result.rows.length === 0) {
                throw new Error('Commission not found');
            }
            await client.query('COMMIT');
            const commission = result.rows[0];
            await this.notifySellerEarningRefunded(commission);
            return commission;
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error refunding commission:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async getSellerEarnings(sellerId, period = 'all_time') {
        const dateFilter = this.getDateFilter(period);
        const query = `
      SELECT 
        seller_id,
        seller_type,
        COUNT(*) as total_orders,
        SUM(product_price * quantity) as total_sales,
        SUM(commission_amount) as total_commissions,
        SUM(net_amount) as total_earnings,
        SUM(CASE WHEN status = 'paid' THEN net_amount ELSE 0 END) as paid_earnings,
        SUM(CASE WHEN status = 'approved' THEN net_amount ELSE 0 END) as pending_earnings
      FROM order_commissions
      WHERE seller_id = $1 ${dateFilter}
      GROUP BY seller_id, seller_type
    `;
        const result = await this.pool.query(query, [sellerId]);
        if (result.rows.length === 0) {
            return {
                seller_id: sellerId,
                seller_type: 'casual_seller',
                total_orders: 0,
                total_sales: 0,
                total_commissions: 0,
                total_earnings: 0,
                pending_earnings: 0,
                paid_earnings: 0,
                period
            };
        }
        return {
            ...result.rows[0],
            period
        };
    }
    async getSellerCommissions(sellerId, status) {
        let query = 'SELECT * FROM order_commissions WHERE seller_id = $1';
        const params = [sellerId];
        if (status) {
            query += ' AND status = $2';
            params.push(status);
        }
        query += ' ORDER BY created_at DESC';
        const result = await this.pool.query(query, params);
        return result.rows;
    }
    getAvailableTiers() {
        return commissionStructure_1.sellerTiers;
    }
    getCategoryCommissions() {
        return commissionStructure_1.categoryCommissions;
    }
    calculateOrderCommission(tierId, categoryId, productPrice) {
        return (0, commissionStructure_1.calculateCommission)(tierId, categoryId, productPrice);
    }
    async notifySellerEarningPaid(commission) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                commission.seller_id,
                commission.seller_type,
                'payment_received',
                'Pagamento Ricevuto',
                `Hai ricevuto €${commission.net_amount.toFixed(2)} per l'ordine ${commission.order_id}`,
                commission.order_id
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating seller notification:', error);
        }
    }
    async notifySellerEarningRefunded(commission) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type,
          title, message, related_order_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                commission.seller_id,
                commission.seller_type,
                'refund_processed',
                'Rimborso Processato',
                `Un rimborso di €${commission.net_amount.toFixed(2)} è stato processato per l'ordine ${commission.order_id}`,
                commission.order_id
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating seller notification:', error);
        }
    }
    getDateFilter(period) {
        switch (period) {
            case 'daily':
                return "AND DATE(created_at) = CURRENT_DATE";
            case 'weekly':
                return "AND created_at >= CURRENT_DATE - INTERVAL '7 days'";
            case 'monthly':
                return "AND created_at >= CURRENT_DATE - INTERVAL '30 days'";
            default:
                return '';
        }
    }
}
exports.CommissionService = CommissionService;
//# sourceMappingURL=commission.service.js.map
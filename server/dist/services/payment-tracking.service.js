"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentTrackingService = void 0;
const payment_service_1 = require("./payment.service");
class PaymentTrackingService {
    constructor(pool) {
        this.pool = pool;
        this.paymentService = payment_service_1.PaymentService.getInstance(pool);
    }
    static getInstance(pool) {
        if (!PaymentTrackingService.instance && pool) {
            PaymentTrackingService.instance = new PaymentTrackingService(pool);
        }
        return PaymentTrackingService.instance;
    }
    async getTransactionTracking(transactionId) {
        const result = await this.pool.query('SELECT * FROM payment_tracking WHERE transaction_id = $1 ORDER BY created_at ASC', [transactionId]);
        return result.rows;
    }
    async processBankTransfersCheck() {
        console.log('🔍 Starting bank transfers check...');
        try {
            const pendingTransfers = await this.pool.query(`SELECT * FROM payment_transactions 
         WHERE payment_method = 'bank_transfer' 
         AND payment_status = 'pending'
         AND created_at < NOW() - INTERVAL '48 hours'`);
            console.log(`Found ${pendingTransfers.rows.length} pending bank transfers to check`);
            for (const transaction of pendingTransfers.rows) {
                const hasBeenPaid = Math.random() > 0.7;
                if (hasBeenPaid) {
                    const bankReference = `BANK-REF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
                    await this.paymentService.confirmBankTransfer(transaction.id, bankReference, new Date());
                    console.log(`✅ Bank transfer confirmed: ${transaction.transaction_reference}`);
                }
            }
        }
        catch (error) {
            console.error('Error processing bank transfers check:', error);
        }
    }
    async checkPendingTransactions() {
        console.log('🔍 Checking pending transactions...');
        try {
            const pendingTransactions = await this.pool.query(`SELECT * FROM payment_transactions 
         WHERE payment_status IN ('pending', 'processing')`);
            console.log(`Found ${pendingTransactions.rows.length} pending transactions`);
            for (const transaction of pendingTransactions.rows) {
                console.log(`Transaction ${transaction.transaction_reference}: ${transaction.payment_status}`);
            }
        }
        catch (error) {
            console.error('Error checking pending transactions:', error);
        }
    }
    async getPaymentStatistics() {
        const result = await this.pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN payment_status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) as failed,
        SUM(amount) as total_amount
      FROM payment_transactions
      WHERE created_at >= NOW() - INTERVAL '30 days'
    `);
        const stats = result.rows[0];
        return {
            total: parseInt(stats.total),
            pending: parseInt(stats.pending),
            completed: parseInt(stats.completed),
            failed: parseInt(stats.failed),
            total_amount: parseFloat(stats.total_amount || 0)
        };
    }
    async getTransactionsByPaymentMethod() {
        const result = await this.pool.query(`
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM payment_transactions
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY payment_method
    `);
        const stats = {
            card: 0,
            bank_transfer: 0,
            cash_on_delivery: 0,
            stripe: 0
        };
        result.rows.forEach((row) => {
            if (stats.hasOwnProperty(row.payment_method)) {
                stats[row.payment_method] = parseInt(row.count);
            }
        });
        return stats;
    }
}
exports.PaymentTrackingService = PaymentTrackingService;
//# sourceMappingURL=payment-tracking.service.js.map
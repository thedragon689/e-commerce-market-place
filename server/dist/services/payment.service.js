"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const uuid_1 = require("uuid");
class PaymentService {
    constructor(pool) {
        this.pool = pool;
    }
    static getInstance(pool) {
        if (!PaymentService.instance && pool) {
            PaymentService.instance = new PaymentService(pool);
        }
        return PaymentService.instance;
    }
    generateTransactionReference() {
        return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    }
    generateIban() {
        const countryCode = 'IT';
        const checkDigits = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        const bankCode = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        const branchCode = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
        const accountNumber = Math.floor(Math.random() * 100000000000000).toString().padStart(12, '0');
        return `${countryCode}${checkDigits}${bankCode}${branchCode}${accountNumber}`;
    }
    async createBankTransferTransaction(userId, amount, currency, orderId, sellerId, sellerType, bankData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const transactionId = (0, uuid_1.v4)();
            const transactionReference = this.generateTransactionReference();
            const iban = this.generateIban();
            const sellerIban = this.generateIban();
            const query = `
        INSERT INTO payment_transactions (
          id, order_id, user_id, seller_id, seller_type,
          payment_method, payment_status, amount, currency,
          transaction_reference, iban, bank_name, account_holder,
          payment_details, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
            const result = await client.query(query, [
                transactionId,
                orderId,
                userId,
                sellerId,
                sellerType,
                'bank_transfer',
                'pending',
                amount,
                currency,
                transactionReference,
                sellerIban,
                bankData.bank_name,
                bankData.account_holder,
                JSON.stringify({
                    buyer_iban: bankData.iban,
                    ...bankData
                })
            ]);
            await client.query('COMMIT');
            await this.trackPaymentStatus(transactionId, 'pending', 'Bank transfer transaction created', 'system');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error creating bank transfer transaction:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async createCashOnDeliveryTransaction(userId, amount, currency, orderId, sellerId, sellerType, cashData) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const transactionId = (0, uuid_1.v4)();
            const transactionReference = this.generateTransactionReference();
            const totalAmount = amount + cashData.additional_fee;
            const query = `
        INSERT INTO payment_transactions (
          id, order_id, user_id, seller_id, seller_type,
          payment_method, payment_status, amount, currency,
          transaction_reference, cash_on_delivery_fee,
          payment_details, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
            const result = await client.query(query, [
                transactionId,
                orderId,
                userId,
                sellerId,
                sellerType,
                'cash_on_delivery',
                'pending',
                totalAmount,
                currency,
                transactionReference,
                cashData.additional_fee,
                JSON.stringify(cashData)
            ]);
            await client.query('COMMIT');
            await this.trackPaymentStatus(transactionId, 'pending', 'Cash on delivery order created', 'system');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error creating cash on delivery transaction:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async confirmBankTransfer(transactionId, bankReference, confirmationDate) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE payment_transactions 
        SET payment_status = 'completed',
            bank_reference = $1,
            bank_confirmation_date = $2,
            confirmed_at = CURRENT_TIMESTAMP,
            completed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;
            const result = await client.query(query, [
                bankReference,
                confirmationDate || new Date(),
                transactionId
            ]);
            if (result.rows.length === 0) {
                throw new Error('Transaction not found');
            }
            await client.query('COMMIT');
            await this.trackPaymentStatus(transactionId, 'completed', 'Bank transfer confirmed by bank reference', 'system');
            const transaction = result.rows[0];
            if (transaction.seller_id && transaction.seller_type) {
                await this.notifySeller(transaction.seller_id, transaction.seller_type, 'payment_received', `Pagamento completato: ${transaction.transaction_reference}`, `Hai ricevuto un pagamento di €${transaction.amount} via bonifico bancario.`, transaction.order_id, undefined, transaction.id);
            }
            return transaction;
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error confirming bank transfer:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    async trackPaymentStatus(transactionId, status, message, performedBy) {
        try {
            await this.pool.query(`INSERT INTO payment_tracking (id, transaction_id, status, status_message, performed_by)
         VALUES ($1, $2, $3, $4, $5)`, [(0, uuid_1.v4)(), transactionId, status, message, performedBy]);
        }
        catch (error) {
            console.error('Error tracking payment status:', error);
        }
    }
    async notifySeller(sellerId, sellerType, notificationType, title, message, relatedOrderId, relatedProductId, transactionId) {
        try {
            const client = await this.pool.connect();
            await client.query(`INSERT INTO seller_notifications (
          id, seller_id, seller_type, notification_type, 
          title, message, related_order_id, related_product_id,
          is_read, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE, CURRENT_TIMESTAMP)`, [
                (0, uuid_1.v4)(),
                sellerId,
                sellerType,
                notificationType,
                title,
                message,
                relatedOrderId,
                relatedProductId
            ]);
            client.release();
        }
        catch (error) {
            console.error('Error creating seller notification:', error);
        }
    }
    async getUserTransactions(userId) {
        const result = await this.pool.query('SELECT * FROM payment_transactions WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        return result.rows;
    }
    async getTransaction(transactionId) {
        const result = await this.pool.query('SELECT * FROM payment_transactions WHERE id = $1', [transactionId]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }
    async updateTransactionStatus(transactionId, newStatus, performedBy = 'system') {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const query = `
        UPDATE payment_transactions 
        SET payment_status = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
            const result = await client.query(query, [newStatus, transactionId]);
            if (result.rows.length === 0) {
                throw new Error('Transaction not found');
            }
            await client.query('COMMIT');
            await this.trackPaymentStatus(transactionId, newStatus, `Status updated to ${newStatus}`, performedBy);
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            console.error('Error updating transaction status:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
}
exports.PaymentService = PaymentService;
//# sourceMappingURL=payment.service.js.map
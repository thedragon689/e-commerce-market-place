"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookHandlerService = void 0;
const stripe_connect_service_1 = require("./stripe-connect.service");
const paypal_commerce_service_1 = require("./paypal-commerce.service");
const return_service_1 = require("./return.service");
const commission_service_1 = require("./commission.service");
class WebhookHandlerService {
    constructor(pool) {
        this.pool = pool;
        this.stripeService = stripe_connect_service_1.StripeConnectService.getInstance();
        this.paypalService = paypal_commerce_service_1.PayPalCommerceService.getInstance(pool);
        this.returnService = return_service_1.ReturnService.getInstance(pool);
        this.commissionService = commission_service_1.CommissionService.getInstance(pool);
    }
    async handleStripeWebhook(eventType, data) {
        switch (eventType) {
            case 'checkout.session.completed':
                await this.handleStripeCheckoutCompleted(data);
                break;
            case 'payment_intent.succeeded':
                await this.handleStripePaymentSucceeded(data);
                break;
            case 'charge.refunded':
                await this.handleStripeRefund(data);
                break;
            case 'transfer.paid':
                await this.handleStripePayoutCompleted(data);
                break;
            default:
                console.log(`Unhandled Stripe event: ${eventType}`);
        }
    }
    async handlePayPalWebhook(eventType, data) {
        switch (eventType) {
            case 'CHECKOUT.ORDER.COMPLETED':
                await this.handlePayPalCheckoutCompleted(data);
                break;
            case 'PAYMENT.CAPTURE.COMPLETED':
                await this.handlePayPalPaymentCompleted(data);
                break;
            case 'PAYMENT.CAPTURE.REFUNDED':
                await this.handlePayPalRefund(data);
                break;
            default:
                console.log(`Unhandled PayPal event: ${eventType}`);
        }
    }
    async handleStripeCheckoutCompleted(data) {
        const { id, metadata } = data.object;
        if (metadata.orderId) {
            await this.pool.query('UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', ['confirmed', metadata.orderId]);
            if (metadata.sellerId && metadata.productId && metadata.categoryId) {
                await this.commissionService.createOrderCommission(metadata.orderId, metadata.sellerId, metadata.sellerType || 'casual_seller', metadata.productId, metadata.categoryId, parseFloat(metadata.amount), parseInt(metadata.quantity), metadata.tierId || 'casual_seller');
            }
            console.log(`Order ${metadata.orderId} confirmed via Stripe checkout`);
        }
    }
    async handleStripePaymentSucceeded(data) {
        const { id, metadata } = data.object;
        if (metadata.commissionId) {
            await this.commissionService.markCommissionPaid(metadata.commissionId);
        }
        console.log(`Payment intent ${id} succeeded`);
    }
    async handleStripeRefund(data) {
        const { id, metadata } = data.object;
        if (metadata.returnRequestId) {
            const returnRequest = await this.pool.query('SELECT * FROM return_requests WHERE id = $1', [metadata.returnRequestId]);
            if (returnRequest.rows.length > 0) {
                if (returnRequest.rows[0].commission_id) {
                    await this.commissionService.refundCommission(returnRequest.rows[0].commission_id);
                }
                await this.pool.query('UPDATE return_requests SET status = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2', ['completed', metadata.returnRequestId]);
                console.log(`Refund completed for return request ${metadata.returnRequestId}`);
            }
        }
    }
    async handleStripePayoutCompleted(data) {
        const { destination, amount } = data.object;
        console.log(`Payout of €${(amount / 100).toFixed(2)} completed to ${destination}`);
    }
    async handlePayPalCheckoutCompleted(data) {
        const { orderId } = data.resource;
        await this.pool.query('UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', ['confirmed', orderId]);
        console.log(`Order ${orderId} confirmed via PayPal`);
    }
    async handlePayPalPaymentCompleted(data) {
        const { id } = data.resource;
        console.log(`PayPal payment ${id} completed`);
    }
    async handlePayPalRefund(data) {
        const { id } = data.resource;
        console.log(`PayPal refund ${id} completed`);
    }
    async generateCreditNote(returnRequestId) {
        const returnRequest = await this.pool.query('SELECT * FROM return_requests WHERE id = $1', [returnRequestId]);
        if (returnRequest.rows.length === 0) {
            throw new Error('Return request not found');
        }
        const req = returnRequest.rows[0];
        const creditNoteNumber = `NC-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        await this.pool.query(`INSERT INTO credit_notes (
        id, return_request_id, order_id, credit_note_number,
        amount, tax_rate, tax_amount, total_amount,
        reason, status, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`, [
            `credit_${Date.now()}`,
            returnRequestId,
            req.order_id,
            creditNoteNumber,
            req.refund_amount,
            0.22,
            req.refund_amount * 0.22,
            req.refund_amount * 1.22,
            req.reason,
            'issued'
        ]);
        await this.pool.query(`INSERT INTO seller_notifications (
        id, seller_id, seller_type, notification_type,
        title, message, related_order_id, is_read, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, CURRENT_TIMESTAMP)`, [
            `notif_${Date.now()}`,
            req.seller_id,
            'casual_seller',
            'credit_note_issued',
            'Nota di Credito Emessa',
            `Nota di credito ${creditNoteNumber} emessa per reso.`,
            req.order_id
        ]);
        return creditNoteNumber;
    }
    verifyWebhookSignature(payload, signature, secret) {
        return true;
    }
}
exports.WebhookHandlerService = WebhookHandlerService;
//# sourceMappingURL=webhook-handler.service.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const stripe_1 = __importDefault(require("stripe"));
const database_service_1 = require("./database.service");
class StripeService {
    constructor() {
        this.stripe = null;
        this.initialized = false;
        this.db = database_service_1.DatabaseService.getInstance();
    }
    initializeStripe() {
        if (!this.initialized) {
            const stripeKey = process.env.STRIPE_SECRET_KEY || '';
            if (stripeKey) {
                this.stripe = new stripe_1.default(stripeKey, {
                    apiVersion: '2023-10-16',
                });
            }
            else {
                console.warn('⚠️ Stripe API key not configured. Stripe features will be disabled.');
                this.stripe = null;
            }
            this.initialized = true;
        }
        return this.stripe;
    }
    isStripeAvailable() {
        return !!this.initializeStripe();
    }
    static getInstance() {
        if (!StripeService.instance) {
            StripeService.instance = new StripeService();
        }
        return StripeService.instance;
    }
    isConfigured() {
        return this.stripe !== null;
    }
    async createCustomer(data) {
        const stripe = this.initializeStripe();
        if (!stripe) {
            throw new Error('Stripe not configured. Please set STRIPE_SECRET_KEY in environment variables.');
        }
        try {
            const customer = await stripe.customers.create({
                email: data.email,
                name: data.name,
                phone: data.phone,
                address: data.address,
                metadata: {
                    source: 'artistic_ecommerce'
                }
            });
            await this.saveCustomerId(data.email, customer.id);
            return customer;
        }
        catch (error) {
            console.error('Error creating Stripe customer:', error);
            throw new Error('Failed to create customer');
        }
    }
    async createPaymentIntent(data) {
        try {
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: Math.round(data.amount * 100),
                currency: data.currency || 'eur',
                customer: data.customerId,
                metadata: data.metadata || {},
                description: data.description,
                automatic_payment_methods: {
                    enabled: true,
                },
                confirmation_method: 'manual',
                confirm: false,
            });
            return {
                success: true,
                paymentIntentId: paymentIntent.id,
                clientSecret: paymentIntent.client_secret || undefined,
            };
        }
        catch (error) {
            console.error('Error creating payment intent:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    async confirmPaymentIntent(paymentIntentId) {
        try {
            const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId);
            if (paymentIntent.status === 'succeeded') {
                return {
                    success: true,
                    paymentIntentId: paymentIntent.id,
                };
            }
            else {
                return {
                    success: false,
                    error: `Payment failed with status: ${paymentIntent.status}`,
                };
            }
        }
        catch (error) {
            console.error('Error confirming payment intent:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    async getPaymentIntent(paymentIntentId) {
        try {
            return await this.stripe.paymentIntents.retrieve(paymentIntentId);
        }
        catch (error) {
            console.error('Error retrieving payment intent:', error);
            return null;
        }
    }
    async createSetupIntent(customerId) {
        try {
            const setupIntent = await this.stripe.setupIntents.create({
                customer: customerId,
                payment_method_types: ['card'],
                usage: 'off_session',
            });
            return {
                success: true,
                clientSecret: setupIntent.client_secret || undefined,
            };
        }
        catch (error) {
            console.error('Error creating setup intent:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    async getCustomerPaymentMethods(customerId) {
        try {
            const paymentMethods = await this.stripe.paymentMethods.list({
                customer: customerId,
                type: 'card',
            });
            return paymentMethods.data;
        }
        catch (error) {
            console.error('Error retrieving payment methods:', error);
            return [];
        }
    }
    async createSubscription(customerId, priceId, metadata) {
        try {
            const subscription = await this.stripe.subscriptions.create({
                customer: customerId,
                items: [{ price: priceId }],
                metadata: metadata || {},
                expand: ['latest_invoice.payment_intent'],
            });
            return subscription;
        }
        catch (error) {
            console.error('Error creating subscription:', error);
            return null;
        }
    }
    async cancelSubscription(subscriptionId) {
        try {
            await this.stripe.subscriptions.cancel(subscriptionId);
            return true;
        }
        catch (error) {
            console.error('Error canceling subscription:', error);
            return false;
        }
    }
    async createRefund(paymentIntentId, amount, reason) {
        try {
            const refundData = {
                payment_intent: paymentIntentId,
                reason: reason || 'requested_by_customer',
            };
            if (amount) {
                refundData.amount = Math.round(amount * 100);
            }
            const refund = await this.stripe.refunds.create(refundData);
            return refund;
        }
        catch (error) {
            console.error('Error creating refund:', error);
            return null;
        }
    }
    async handleWebhook(payload, signature) {
        try {
            const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
            if (!webhookSecret) {
                throw new Error('Webhook secret not configured');
            }
            const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
            switch (event.type) {
                case 'payment_intent.succeeded':
                    await this.handlePaymentSucceeded(event.data.object);
                    break;
                case 'payment_intent.payment_failed':
                    await this.handlePaymentFailed(event.data.object);
                    break;
                case 'customer.subscription.created':
                    await this.handleSubscriptionCreated(event.data.object);
                    break;
                case 'customer.subscription.deleted':
                    await this.handleSubscriptionDeleted(event.data.object);
                    break;
                default:
                    console.log(`Unhandled event type: ${event.type}`);
            }
            return true;
        }
        catch (error) {
            console.error('Webhook error:', error);
            return false;
        }
    }
    async handlePaymentSucceeded(paymentIntent) {
        try {
            const orderId = paymentIntent.metadata.orderId;
            if (orderId) {
                await this.db.query('UPDATE orders SET status = $1, payment_intent_id = $2, paid_at = NOW() WHERE id = $3', ['paid', paymentIntent.id, orderId]);
            }
            console.log(`Payment succeeded for order: ${orderId}`);
        }
        catch (error) {
            console.error('Error handling payment succeeded:', error);
        }
    }
    async handlePaymentFailed(paymentIntent) {
        try {
            const orderId = paymentIntent.metadata.orderId;
            if (orderId) {
                await this.db.query('UPDATE orders SET status = $1, payment_intent_id = $2 WHERE id = $3', ['payment_failed', paymentIntent.id, orderId]);
            }
            console.log(`Payment failed for order: ${orderId}`);
        }
        catch (error) {
            console.error('Error handling payment failed:', error);
        }
    }
    async handleSubscriptionCreated(subscription) {
        try {
            console.log(`Subscription created: ${subscription.id}`);
        }
        catch (error) {
            console.error('Error handling subscription created:', error);
        }
    }
    async handleSubscriptionDeleted(subscription) {
        try {
            console.log(`Subscription deleted: ${subscription.id}`);
        }
        catch (error) {
            console.error('Error handling subscription deleted:', error);
        }
    }
    async saveCustomerId(email, customerId) {
        try {
            await this.db.query('UPDATE users SET stripe_customer_id = $1 WHERE email = $2', [customerId, email]);
        }
        catch (error) {
            console.error('Error saving customer ID:', error);
        }
    }
    async getCustomerId(email) {
        try {
            const result = await this.db.query('SELECT stripe_customer_id FROM users WHERE email = $1', [email]);
            return result.rows[0]?.stripe_customer_id || null;
        }
        catch (error) {
            console.error('Error getting customer ID:', error);
            return null;
        }
    }
    async createPaymentLink(amount, currency = 'eur', description) {
        try {
            const paymentLink = await this.stripe.paymentLinks.create({
                line_items: [
                    {
                        price_data: {
                            currency: currency,
                            product_data: {
                                name: description || 'Artistic Product',
                            },
                            unit_amount: Math.round(amount * 100),
                        },
                        quantity: 1,
                    },
                ],
                after_completion: {
                    type: 'redirect',
                    redirect: {
                        url: `${process.env.FRONTEND_URL}/payment-success`,
                    },
                },
            });
            return paymentLink.url;
        }
        catch (error) {
            console.error('Error creating payment link:', error);
            return null;
        }
    }
}
exports.StripeService = StripeService;
//# sourceMappingURL=stripe.service.js.map
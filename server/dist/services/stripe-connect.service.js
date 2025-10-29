"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeConnectService = void 0;
const stripe_1 = __importDefault(require("stripe"));
class StripeConnectService {
    constructor() {
        const stripeKey = process.env.STRIPE_SECRET_KEY;
        this.stripe = stripeKey ? new stripe_1.default(stripeKey, {
            apiVersion: '2024-11-20.acacia',
        }) : null;
    }
    static getInstance() {
        if (!StripeConnectService.instance) {
            StripeConnectService.instance = new StripeConnectService();
        }
        return StripeConnectService.instance;
    }
    async createConnectAccount(email, country = 'IT') {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const account = await this.stripe.accounts.create({
                type: 'express',
                country,
                email,
                capabilities: {
                    card_payments: { requested: true },
                    transfers: { requested: true },
                },
            });
            return {
                id: account.id,
                business_type: account.type,
                charges_enabled: account.charges_enabled,
                payouts_enabled: account.payouts_enabled,
                country: account.country,
                email,
            };
        }
        catch (error) {
            console.error('Error creating Connect account:', error);
            throw error;
        }
    }
    async createAccountLink(accountId, returnUrl) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const accountLink = await this.stripe.accountLinks.create({
                account: accountId,
                refresh_url: returnUrl,
                return_url: returnUrl,
                type: 'account_onboarding',
            });
            return { url: accountLink.url };
        }
        catch (error) {
            console.error('Error creating account link:', error);
            throw error;
        }
    }
    async createPaymentWithSplit(amount, currency, applicationFee, customerId, connectedAccountId, metadata = {}) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount,
                currency,
                customer: customerId,
                payment_method_types: ['card'],
                application_fee_amount: applicationFee,
                transfer_data: {
                    destination: connectedAccountId,
                },
                metadata,
            });
            return {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
            };
        }
        catch (error) {
            console.error('Error creating payment with split:', error);
            throw error;
        }
    }
    async refundPayment(paymentIntentId, amount, reason) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const refund = await this.stripe.refunds.create({
                payment_intent: paymentIntentId,
                amount,
                reason,
                reverse_transfer: true,
                refund_application_fee: true,
            });
            return refund;
        }
        catch (error) {
            console.error('Error refunding payment:', error);
            throw error;
        }
    }
    async createPayout(accountId, amount, currency = 'eur', description) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const transfer = await this.stripe.transfers.create({
                amount,
                currency,
                destination: accountId,
                description: description || 'ArtistHub Seller Payout',
            });
            return transfer;
        }
        catch (error) {
            console.error('Error creating payout:', error);
            throw error;
        }
    }
    async getConnectAccount(accountId) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const account = await this.stripe.accounts.retrieve(accountId);
            return {
                id: account.id,
                business_type: account.type,
                charges_enabled: account.charges_enabled,
                payouts_enabled: account.payouts_enabled,
                country: account.country,
                email: 'email' in account ? account.email : undefined,
                display_name: 'display_name' in account ? account.display_name : undefined,
            };
        }
        catch (error) {
            console.error('Error retrieving Connect account:', error);
            throw error;
        }
    }
    async createLoginLink(accountId, returnUrl) {
        if (!this.stripe) {
            throw new Error('Stripe is not configured');
        }
        try {
            const loginLink = await this.stripe.accounts.createLoginLink(accountId, {
                return_url: returnUrl,
            });
            return { url: loginLink.url };
        }
        catch (error) {
            console.error('Error creating login link:', error);
            throw error;
        }
    }
    isConfigured() {
        return this.stripe !== null;
    }
}
exports.StripeConnectService = StripeConnectService;
//# sourceMappingURL=stripe-connect.service.js.map
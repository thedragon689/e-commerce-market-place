"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const stripe_connect_service_1 = require("../services/stripe-connect.service");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
const stripeConnectService = stripe_connect_service_1.StripeConnectService.getInstance();
router.post('/create-account', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { email, country = 'IT' } = req.body;
        const userId = req.user.id;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }
        const account = await stripeConnectService.createConnectAccount(email, country);
        res.json({
            success: true,
            message: 'Connect account created successfully',
            data: { account }
        });
    }
    catch (error) {
        console.error('Error creating Connect account:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error creating Connect account'
        });
    }
});
router.post('/account-link', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { accountId, returnUrl } = req.body;
        if (!accountId || !returnUrl) {
            return res.status(400).json({
                success: false,
                message: 'Account ID and return URL are required'
            });
        }
        const { url } = await stripeConnectService.createAccountLink(accountId, returnUrl);
        res.json({
            success: true,
            data: { url }
        });
    }
    catch (error) {
        console.error('Error creating account link:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error creating account link'
        });
    }
});
router.post('/payment-intent', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { amount, currency = 'eur', applicationFee, customerId, connectedAccountId, metadata = {} } = req.body;
        if (!amount || !applicationFee || !customerId || !connectedAccountId) {
            return res.status(400).json({
                success: false,
                message: 'Amount, application fee, customer ID, and connected account ID are required'
            });
        }
        const { clientSecret, paymentIntentId } = await stripeConnectService.createPaymentWithSplit(amount, currency, applicationFee, customerId, connectedAccountId, metadata);
        res.json({
            success: true,
            data: {
                clientSecret,
                paymentIntentId
            }
        });
    }
    catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error creating payment intent'
        });
    }
});
router.post('/refund', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { paymentIntentId, amount, reason } = req.body;
        if (!paymentIntentId) {
            return res.status(400).json({
                success: false,
                message: 'Payment Intent ID is required'
            });
        }
        const refund = await stripeConnectService.refundPayment(paymentIntentId, amount, reason);
        res.json({
            success: true,
            data: { refund }
        });
    }
    catch (error) {
        console.error('Error processing refund:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error processing refund'
        });
    }
});
router.get('/account/:accountId', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { accountId } = req.params;
        const account = await stripeConnectService.getConnectAccount(accountId);
        res.json({
            success: true,
            data: { account }
        });
    }
    catch (error) {
        console.error('Error retrieving Connect account:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error retrieving Connect account'
        });
    }
});
router.post('/login-link', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        if (!stripeConnectService.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: 'Stripe Connect is not configured'
            });
        }
        const { accountId, returnUrl } = req.body;
        if (!accountId) {
            return res.status(400).json({
                success: false,
                message: 'Account ID is required'
            });
        }
        const { url } = await stripeConnectService.createLoginLink(accountId, returnUrl);
        res.json({
            success: true,
            data: { url }
        });
    }
    catch (error) {
        console.error('Error creating login link:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error creating login link'
        });
    }
});
exports.default = router;
//# sourceMappingURL=stripe-connect.routes.js.map
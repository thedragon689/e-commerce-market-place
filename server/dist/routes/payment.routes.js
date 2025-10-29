"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
const getStripeService = () => {
    console.warn('⚠️  Stripe service disabled - API key not configured');
    return null;
};
const validatePaymentRequest = (req, res, next) => {
    const { amount, currency, description } = req.body;
    if (!amount || amount <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Amount is required and must be greater than 0'
        });
    }
    if (currency && !['eur', 'usd', 'gbp'].includes(currency)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid currency. Supported: eur, usd, gbp'
        });
    }
    next();
};
router.post('/create-payment-intent', auth_middleware_1.authMiddleware, validatePaymentRequest, async (req, res) => {
    try {
        const { amount, currency = 'eur', description, orderId } = req.body;
        const userEmail = req.user?.email;
        if (!userEmail) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const stripeService = getStripeService();
        if (!stripeService) {
            return res.status(503).json({
                success: false,
                message: 'Payment service temporarily unavailable'
            });
        }
        let customerId = await stripeService.getCustomerId(userEmail);
        if (!customerId) {
            const customer = await stripeService.createCustomer({
                email: userEmail,
                name: req.user?.name
            });
            customerId = customer.id;
        }
        const result = await stripeService.createPaymentIntent({
            amount,
            currency,
            customerId,
            description,
            metadata: {
                orderId: orderId || '',
                userEmail
            }
        });
        if (result.success) {
            res.json({
                success: true,
                clientSecret: result.clientSecret,
                paymentIntentId: result.paymentIntentId
            });
        }
        else {
            res.status(400).json({
                success: false,
                message: result.error
            });
        }
    }
    catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/confirm-payment', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { paymentIntentId } = req.body;
        if (!paymentIntentId) {
            return res.status(400).json({
                success: false,
                message: 'Payment Intent ID is required'
            });
        }
        const result = await stripeService.confirmPaymentIntent(paymentIntentId);
        if (result.success) {
            res.json({
                success: true,
                message: 'Payment confirmed successfully'
            });
        }
        else {
            res.status(400).json({
                success: false,
                message: result.error
            });
        }
    }
    catch (error) {
        console.error('Error confirming payment:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/payment-intent/:id', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const paymentIntent = await stripeService.getPaymentIntent(id);
        if (paymentIntent) {
            res.json({
                success: true,
                paymentIntent: {
                    id: paymentIntent.id,
                    status: paymentIntent.status,
                    amount: paymentIntent.amount,
                    currency: paymentIntent.currency,
                    description: paymentIntent.description,
                    metadata: paymentIntent.metadata
                }
            });
        }
        else {
            res.status(404).json({
                success: false,
                message: 'Payment Intent not found'
            });
        }
    }
    catch (error) {
        console.error('Error retrieving payment intent:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/create-setup-intent', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const userEmail = req.user?.email;
        if (!userEmail) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        let customerId = await stripeService.getCustomerId(userEmail);
        if (!customerId) {
            const customer = await stripeService.createCustomer({
                email: userEmail,
                name: req.user?.name
            });
            customerId = customer.id;
        }
        const result = await stripeService.createSetupIntent(customerId);
        if (result.success) {
            res.json({
                success: true,
                clientSecret: result.clientSecret
            });
        }
        else {
            res.status(400).json({
                success: false,
                message: result.error
            });
        }
    }
    catch (error) {
        console.error('Error creating setup intent:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.get('/payment-methods', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const userEmail = req.user?.email;
        if (!userEmail) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const customerId = await stripeService.getCustomerId(userEmail);
        if (!customerId) {
            return res.json({
                success: true,
                paymentMethods: []
            });
        }
        const paymentMethods = await stripeService.getCustomerPaymentMethods(customerId);
        res.json({
            success: true,
            paymentMethods: paymentMethods.map(pm => ({
                id: pm.id,
                type: pm.type,
                card: pm.card ? {
                    brand: pm.card.brand,
                    last4: pm.card.last4,
                    expMonth: pm.card.exp_month,
                    expYear: pm.card.exp_year
                } : null
            }))
        });
    }
    catch (error) {
        console.error('Error retrieving payment methods:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/create-payment-link', auth_middleware_1.authMiddleware, validatePaymentRequest, async (req, res) => {
    try {
        const { amount, currency = 'eur', description } = req.body;
        const paymentLink = await stripeService.createPaymentLink(amount, currency, description);
        if (paymentLink) {
            res.json({
                success: true,
                paymentLink
            });
        }
        else {
            res.status(400).json({
                success: false,
                message: 'Failed to create payment link'
            });
        }
    }
    catch (error) {
        console.error('Error creating payment link:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/webhook', async (req, res) => {
    try {
        const signature = req.headers['stripe-signature'];
        const payload = JSON.stringify(req.body);
        const success = await stripeService.handleWebhook(payload, signature);
        if (success) {
            res.status(200).json({ received: true });
        }
        else {
            res.status(400).json({ received: false });
        }
    }
    catch (error) {
        console.error('Webhook error:', error);
        res.status(400).json({ received: false });
    }
});
router.post('/refund', auth_middleware_1.authMiddleware, async (req, res) => {
    try {
        const { paymentIntentId, amount, reason } = req.body;
        if (!paymentIntentId) {
            return res.status(400).json({
                success: false,
                message: 'Payment Intent ID is required'
            });
        }
        const refund = await stripeService.createRefund(paymentIntentId, amount, reason);
        if (refund) {
            res.json({
                success: true,
                refund: {
                    id: refund.id,
                    amount: refund.amount,
                    status: refund.status,
                    reason: refund.reason
                }
            });
        }
        else {
            res.status(400).json({
                success: false,
                message: 'Failed to create refund'
            });
        }
    }
    catch (error) {
        console.error('Error creating refund:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=payment.routes.js.map
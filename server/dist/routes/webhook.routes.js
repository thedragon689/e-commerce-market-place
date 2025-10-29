"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeWebhookRoutes = void 0;
const express_1 = __importDefault(require("express"));
const webhook_handler_service_1 = require("../services/webhook-handler.service");
const router = express_1.default.Router();
let webhookService;
const initializeWebhookRoutes = (pool) => {
    webhookService = new webhook_handler_service_1.WebhookHandlerService(pool);
    return router;
};
exports.initializeWebhookRoutes = initializeWebhookRoutes;
router.post('/stripe', express_1.default.raw({ type: 'application/json' }), async (req, res) => {
    try {
        const sig = req.headers['stripe-signature'];
        if (!sig) {
            return res.status(400).json({
                success: false,
                message: 'Missing stripe-signature header'
            });
        }
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (webhookSecret) {
            const isValid = webhookService.verifyWebhookSignature(req.body, sig, webhookSecret);
            if (!isValid) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid webhook signature'
                });
            }
        }
        const event = JSON.parse(req.body);
        const eventType = event.type;
        await webhookService.handleStripeWebhook(eventType, event);
        res.json({ success: true, received: true });
    }
    catch (error) {
        console.error('Error handling Stripe webhook:', error);
        res.status(500).json({
            success: false,
            message: 'Webhook processing failed'
        });
    }
});
router.post('/paypal', async (req, res) => {
    try {
        const eventType = req.body.event_type;
        const resourceType = req.body.resource_type;
        const webhookId = process.env.PAYPAL_WEBHOOK_ID;
        await webhookService.handlePayPalWebhook(eventType, req.body);
        res.json({ success: true, received: true });
    }
    catch (error) {
        console.error('Error handling PayPal webhook:', error);
        res.status(500).json({
            success: false,
            message: 'Webhook processing failed'
        });
    }
});
router.post('/generate-credit-note', async (req, res) => {
    try {
        const { returnRequestId } = req.body;
        if (!returnRequestId) {
            return res.status(400).json({
                success: false,
                message: 'Return request ID is required'
            });
        }
        const creditNoteNumber = await webhookService.generateCreditNote(returnRequestId);
        res.json({
            success: true,
            message: 'Credit note generated successfully',
            data: { creditNoteNumber }
        });
    }
    catch (error) {
        console.error('Error generating credit note:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error generating credit note'
        });
    }
});
exports.default = router;
//# sourceMappingURL=webhook.routes.js.map
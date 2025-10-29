import express, { Request, Response } from 'express';
import { WebhookHandlerService } from '../services/webhook-handler.service';
import { Pool } from 'pg';
import crypto from 'crypto';

const router = express.Router();

// Inizializza servizio
let webhookService: WebhookHandlerService;

export const initializeWebhookRoutes = (pool: Pool) => {
  webhookService = new WebhookHandlerService(pool);
  return router;
};

/**
 * POST /api/webhooks/stripe
 * Gestisce webhook da Stripe
 */
router.post('/stripe', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    
    if (!sig) {
      return res.status(400).json({
        success: false,
        message: 'Missing stripe-signature header'
      });
    }

    // Verifica webhook signature
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (webhookSecret) {
      const isValid = webhookService.verifyWebhookSignature(
        req.body,
        sig,
        webhookSecret
      );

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
  } catch (error) {
    console.error('Error handling Stripe webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
});

/**
 * POST /api/webhooks/paypal
 * Gestisce webhook da PayPal
 */
router.post('/paypal', async (req: Request, res: Response) => {
  try {
    const eventType = req.body.event_type;
    const resourceType = req.body.resource_type;

    // Verifica signature PayPal
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    // TODO: Implementare verifica real PayPal webhook signature

    await webhookService.handlePayPalWebhook(eventType, req.body);

    res.json({ success: true, received: true });
  } catch (error) {
    console.error('Error handling PayPal webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
});

/**
 * POST /api/webhooks/generate-credit-note
 * Genera nota di credito per reso
 */
router.post('/generate-credit-note', async (req: Request, res: Response) => {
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
  } catch (error: any) {
    console.error('Error generating credit note:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error generating credit note'
    });
  }
});

export default router;


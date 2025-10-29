import express, { Request, Response } from 'express';
import { StripeConnectService } from '../services/stripe-connect.service';
import { authMiddleware, AuthenticatedRequest } from '../middlewares/auth.middleware';

const router = express.Router();
const stripeConnectService = StripeConnectService.getInstance();

/**
 * POST /api/stripe-connect/create-account
 * Crea un account Connect per venditore
 */
router.post('/create-account', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!stripeConnectService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Stripe Connect is not configured'
      });
    }

    const { email, country = 'IT' } = req.body;
    const userId = req.user!.id;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const account = await stripeConnectService.createConnectAccount(email, country);

    // TODO: Salva account ID nel database associato a userId

    res.json({
      success: true,
      message: 'Connect account created successfully',
      data: { account }
    });
  } catch (error: any) {
    console.error('Error creating Connect account:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating Connect account'
    });
  }
});

/**
 * POST /api/stripe-connect/account-link
 * Crea account link per onboarding
 */
router.post('/account-link', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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
  } catch (error: any) {
    console.error('Error creating account link:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating account link'
    });
  }
});

/**
 * POST /api/stripe-connect/payment-intent
 * Crea Payment Intent con split per marketplace
 */
router.post('/payment-intent', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!stripeConnectService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Stripe Connect is not configured'
      });
    }

    const {
      amount,
      currency = 'eur',
      applicationFee,
      customerId,
      connectedAccountId,
      metadata = {}
    } = req.body;

    if (!amount || !applicationFee || !customerId || !connectedAccountId) {
      return res.status(400).json({
        success: false,
        message: 'Amount, application fee, customer ID, and connected account ID are required'
      });
    }

    const { clientSecret, paymentIntentId } = await stripeConnectService.createPaymentWithSplit(
      amount,
      currency,
      applicationFee,
      customerId,
      connectedAccountId,
      metadata
    );

    res.json({
      success: true,
      data: {
        clientSecret,
        paymentIntentId
      }
    });
  } catch (error: any) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating payment intent'
    });
  }
});

/**
 * POST /api/stripe-connect/refund
 * Elabora rimborso con split
 */
router.post('/refund', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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
  } catch (error: any) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error processing refund'
    });
  }
});

/**
 * GET /api/stripe-connect/account/:accountId
 * Ottieni dettagli account Connect
 */
router.get('/account/:accountId', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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
  } catch (error: any) {
    console.error('Error retrieving Connect account:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error retrieving Connect account'
    });
  }
});

/**
 * POST /api/stripe-connect/login-link
 * Crea login link per dashboard venditore
 */
router.post('/login-link', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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
  } catch (error: any) {
    console.error('Error creating login link:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating login link'
    });
  }
});

export default router;


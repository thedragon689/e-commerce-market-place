import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/auth.middleware';
import { Pool } from 'pg';
import { PaymentTrackingService } from '../services/payment-tracking.service';

const router = Router();

let pool: Pool;

export const initializePaymentTrackingRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  return router;
};

/**
 * GET /api/payment-tracking/:transactionId
 * Ottieni lo storico completo di una transazione
 */
router.get('/:transactionId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { transactionId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const trackingService = PaymentTrackingService.getInstance(pool);
    const tracking = await trackingService.getTransactionTracking(transactionId);

    res.json({
      success: true,
      data: { tracking }
    });
  } catch (error) {
    console.error('Error retrieving payment tracking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/payment-tracking/statistics/overview
 * Ottieni statistiche generali sui pagamenti (admin only)
 */
router.get('/statistics/overview', authMiddleware, requireAdmin, async (req: Request, res: Response) => {
  try {
    const trackingService = PaymentTrackingService.getInstance(pool);
    const statistics = await trackingService.getPaymentStatistics();

    res.json({
      success: true,
      data: { statistics }
    });
  } catch (error) {
    console.error('Error retrieving payment statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/payment-tracking/statistics/by-method
 * Ottieni statistiche per metodo di pagamento (admin only)
 */
router.get('/statistics/by-method', authMiddleware, requireAdmin, async (req: Request, res: Response) => {
  try {
    const trackingService = PaymentTrackingService.getInstance(pool);
    const stats = await trackingService.getTransactionsByPaymentMethod();

    res.json({
      success: true,
      data: { payment_methods: stats }
    });
  } catch (error) {
    console.error('Error retrieving payment method statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * POST /api/payment-tracking/manual-check
 * Esegui manualmente il check bonifici (admin only)
 */
router.post('/manual-check', authMiddleware, requireAdmin, async (req: Request, res: Response) => {
  try {
    const trackingService = PaymentTrackingService.getInstance(pool);
    
    // Esegui il check manualmente (per test)
    await trackingService.processBankTransfersCheck();
    
    res.json({
      success: true,
      message: 'Manual bank transfers check completed'
    });
  } catch (error) {
    console.error('Error in manual check:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;


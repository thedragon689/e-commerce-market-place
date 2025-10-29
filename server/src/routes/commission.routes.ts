import express, { Request, Response } from 'express';
import { CommissionService } from '../services/commission.service';
import { authMiddleware, AuthenticatedRequest } from '../middlewares/auth.middleware';

const router = express.Router();
let commissionService: CommissionService;

// Inizializza il servizio
export const initializeCommissionRoutes = (service: CommissionService) => {
  commissionService = service;
  return router;
};

/**
 * GET /api/commissions/tiers
 * Ottieni tutti i tier disponibili
 */
router.get('/tiers', (req: Request, res: Response) => {
  try {
    const tiers = commissionService.getAvailableTiers();
    
    res.json({
      success: true,
      data: { tiers }
    });
  } catch (error) {
    console.error('Error fetching tiers:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tiers'
    });
  }
});

/**
 * GET /api/commissions/category-commissions
 * Ottieni le commissioni per categoria
 */
router.get('/category-commissions', (req: Request, res: Response) => {
  try {
    const commissions = commissionService.getCategoryCommissions();
    
    res.json({
      success: true,
      data: { commissions }
    });
  } catch (error) {
    console.error('Error fetching category commissions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching category commissions'
    });
  }
});

/**
 * POST /api/commissions/calculate
 * Calcola commissione per un prodotto (utilità)
 */
router.post('/calculate', (req: Request, res: Response) => {
  try {
    const { tierId, categoryId, productPrice } = req.body;
    
    if (!tierId || !categoryId || !productPrice) {
      return res.status(400).json({
        success: false,
        message: 'Tier ID, category ID, and product price are required'
      });
    }
    
    const commission = commissionService.calculateOrderCommission(
      tierId,
      categoryId,
      productPrice
    );
    
    res.json({
      success: true,
      data: { commission }
    });
  } catch (error) {
    console.error('Error calculating commission:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating commission'
    });
  }
});

/**
 * POST /api/commissions/create
 * Crea una commissione per un ordine (admin/vendor solo)
 */
router.post('/create', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      orderId, 
      sellerId, 
      sellerType, 
      productId, 
      categoryId, 
      productPrice, 
      quantity, 
      tierId = 'casual_seller' 
    } = req.body;
    
    if (!orderId || !sellerId || !productId || !categoryId || !productPrice || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    const commission = await commissionService.createOrderCommission(
      orderId,
      sellerId,
      sellerType,
      productId,
      categoryId,
      productPrice,
      quantity,
      tierId
    );
    
    res.status(201).json({
      success: true,
      message: 'Commission created successfully',
      data: { commission }
    });
  } catch (error) {
    console.error('Error creating commission:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating commission'
    });
  }
});

/**
 * PUT /api/commissions/:commissionId/approve
 * Approva una commissione
 */
router.put('/:commissionId/approve', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { commissionId } = req.params;
    
    const commission = await commissionService.approveCommission(commissionId);
    
    res.json({
      success: true,
      message: 'Commission approved successfully',
      data: { commission }
    });
  } catch (error) {
    console.error('Error approving commission:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving commission'
    });
  }
});

/**
 * PUT /api/commissions/:commissionId/pay
 * Marca commissione come pagata
 */
router.put('/:commissionId/pay', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { commissionId } = req.params;
    const { paymentDate } = req.body;
    
    const commission = await commissionService.markCommissionPaid(
      commissionId,
      paymentDate ? new Date(paymentDate) : undefined
    );
    
    res.json({
      success: true,
      message: 'Commission marked as paid',
      data: { commission }
    });
  } catch (error) {
    console.error('Error marking commission paid:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking commission paid'
    });
  }
});

/**
 * PUT /api/commissions/:commissionId/refund
 * Rimborsa una commissione
 */
router.put('/:commissionId/refund', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { commissionId } = req.params;
    
    const commission = await commissionService.refundCommission(commissionId);
    
    res.json({
      success: true,
      message: 'Commission refunded successfully',
      data: { commission }
    });
  } catch (error) {
    console.error('Error refunding commission:', error);
    res.status(500).json({
      success: false,
      message: 'Error refunding commission'
    });
  }
});

/**
 * GET /api/commissions/earnings/:sellerId
 * Ottieni guadagni venditore
 */
router.get('/earnings/:sellerId', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sellerId } = req.params;
    const { period = 'all_time' } = req.query;
    
    const earnings = await commissionService.getSellerEarnings(
      sellerId,
      period as 'daily' | 'weekly' | 'monthly' | 'all_time'
    );
    
    res.json({
      success: true,
      data: { earnings }
    });
  } catch (error) {
    console.error('Error fetching earnings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching earnings'
    });
  }
});

/**
 * GET /api/commissions/seller/:sellerId
 * Ottieni tutte le commissioni di un venditore
 */
router.get('/seller/:sellerId', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sellerId } = req.params;
    const { status } = req.query;
    
    const commissions = await commissionService.getSellerCommissions(
      sellerId,
      status as any
    );
    
    res.json({
      success: true,
      data: { commissions }
    });
  } catch (error) {
    console.error('Error fetching commissions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching commissions'
    });
  }
});

export default router;


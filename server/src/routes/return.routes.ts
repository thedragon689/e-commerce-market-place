import express, { Request, Response } from 'express';
import { ReturnService } from '../services/return.service';
import { authMiddleware, AuthenticatedRequest } from '../middlewares/auth.middleware';

const router = express.Router();
let returnService: ReturnService;

// Inizializza il servizio
export const initializeReturnRoutes = (service: ReturnService) => {
  returnService = service;
  return router;
};

/**
 * POST /api/returns
 * Crea una richiesta di reso
 */
router.post('/', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      orderId,
      orderItemId,
      sellerId,
      productId,
      reason,
      quantity,
      originalPrice,
      reasonDetails
    } = req.body;
    
    const userId = req.user!.id;
    
    if (!orderId || !orderItemId || !sellerId || !productId || !reason || !quantity || !originalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    const returnRequest = await returnService.createReturnRequest(
      orderId,
      userId,
      sellerId,
      productId,
      orderItemId,
      reason,
      quantity,
      originalPrice,
      reasonDetails
    );
    
    res.status(201).json({
      success: true,
      message: 'Return request created successfully',
      data: { returnRequest }
    });
  } catch (error: any) {
    console.error('Error creating return request:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating return request'
    });
  }
});

/**
 * PUT /api/returns/:returnId/approve
 * Approva una richiesta di reso (seller)
 */
router.put('/:returnId/approve', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { returnId } = req.params;
    const { sellerNotes, shippingLabel } = req.body;
    const sellerId = req.user!.id;
    
    const returnRequest = await returnService.approveReturn(
      returnId,
      sellerId,
      sellerNotes,
      shippingLabel
    );
    
    res.json({
      success: true,
      message: 'Return request approved',
      data: { returnRequest }
    });
  } catch (error: any) {
    console.error('Error approving return:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error approving return request'
    });
  }
});

/**
 * PUT /api/returns/:returnId/reject
 * Rifiuta una richiesta di reso (seller)
 */
router.put('/:returnId/reject', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { returnId } = req.params;
    const { reason } = req.body;
    const sellerId = req.user!.id;
    
    const returnRequest = await returnService.rejectReturn(
      returnId,
      sellerId,
      reason
    );
    
    res.json({
      success: true,
      message: 'Return request rejected',
      data: { returnRequest }
    });
  } catch (error: any) {
    console.error('Error rejecting return:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error rejecting return request'
    });
  }
});

/**
 * PUT /api/returns/:returnId/process
 * Elabora il rimborso (admin)
 */
router.put('/:returnId/process', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { returnId } = req.params;
    const adminId = req.user!.id;
    
    // Verifica che l'utente sia admin
    if (req.user!.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
    
    const returnRequest = await returnService.processRefund(
      returnId,
      adminId
    );
    
    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: { returnRequest }
    });
  } catch (error: any) {
    console.error('Error processing refund:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error processing refund'
    });
  }
});

/**
 * GET /api/returns/user
 * Ottieni tutti i resi dell'utente corrente
 */
router.get('/user', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { status } = req.query;
    
    const returns = await returnService.getUserReturns(
      userId,
      status as any
    );
    
    res.json({
      success: true,
      data: { returns }
    });
  } catch (error) {
    console.error('Error fetching user returns:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user returns'
    });
  }
});

/**
 * GET /api/returns/seller
 * Ottieni tutti i resi del venditore corrente
 */
router.get('/seller', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const sellerId = req.user!.id;
    const { status } = req.query;
    
    const returns = await returnService.getSellerReturns(
      sellerId,
      status as any
    );
    
    res.json({
      success: true,
      data: { returns }
    });
  } catch (error) {
    console.error('Error fetching seller returns:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching seller returns'
    });
  }
});

export default router;


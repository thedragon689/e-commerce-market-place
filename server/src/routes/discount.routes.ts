import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { Pool } from 'pg';
import { DiscountService } from '../services/discount.service';

const router = Router();

let pool: Pool;

export const initializeDiscountRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  return router;
};

/**
 * POST /api/discounts/product
 * Crea uno sconto per un prodotto
 */
router.post('/product', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const isSeller = user.role === 'company' || user.role === 'casual_seller';
    
    if (!isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Only sellers can create discounts'
      });
    }

    const {
      product_id,
      discount_type,
      discount_value,
      start_date,
      end_date,
      minimum_purchase_amount,
      maximum_discount_amount,
      usage_limit,
      campaign_name,
      campaign_description,
      promotion_code
    } = req.body;

    if (!product_id || !discount_type || !discount_value || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    const discount = await discountService.createProductDiscount({
      product_id,
      discount_type,
      discount_value,
      is_black_friday: false,
      is_active: true,
      start_date: new Date(start_date),
      end_date: new Date(end_date),
      minimum_purchase_amount,
      maximum_discount_amount,
      usage_limit,
      campaign_name,
      campaign_description,
      promotion_code,
      created_by: user.id,
      seller_type: user.role === 'company' ? 'company' : 'casual_seller'
    });

    res.status(201).json({
      success: true,
      message: 'Discount created successfully',
      data: { discount }
    });
  } catch (error) {
    console.error('Error creating discount:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * POST /api/discounts/black-friday
 * Crea uno sconto Black Friday
 */
router.post('/black-friday', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const isSeller = user.role === 'company' || user.role === 'casual_seller';
    
    if (!isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Only sellers can create Black Friday discounts'
      });
    }

    const {
      product_id,
      discount_value,
      start_date,
      end_date,
      bf_deal_type = 'all_day',
      promotion_code,
      usage_limit
    } = req.body;

    if (!product_id || !discount_value || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    const discount = await discountService.createBlackFridayDiscount(
      product_id,
      discount_value,
      new Date(start_date),
      new Date(end_date),
      user.id,
      user.role === 'company' ? 'company' : 'casual_seller',
      {
        bf_deal_type,
        promotion_code,
        usage_limit,
        campaignName: `Black Friday ${new Date().getFullYear()}`
      }
    );

    res.status(201).json({
      success: true,
      message: 'Black Friday discount created successfully',
      data: { discount }
    });
  } catch (error) {
    console.error('Error creating Black Friday discount:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/discounts/my-discounts
 * Ottieni tutti gli sconti del venditore autenticato
 */
router.get('/my-discounts', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const isSeller = user.role === 'company' || user.role === 'casual_seller';
    
    if (!isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    const discounts = await discountService.getSellerDiscounts(
      user.id,
      user.role === 'company' ? 'company' : 'casual_seller',
      req.query.include_inactive === 'true'
    );

    res.json({
      success: true,
      data: { discounts }
    });
  } catch (error) {
    console.error('Error retrieving discounts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/discounts/product/:productId
 * Ottieni sconti per un prodotto specifico
 */
router.get('/product/:productId', async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    
    const discountService = DiscountService.getInstance(pool);
    const discounts = await discountService.getProductDiscounts(productId);

    res.json({
      success: true,
      data: { discounts }
    });
  } catch (error) {
    console.error('Error retrieving product discounts:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * PUT /api/discounts/:discountId
 * Aggiorna uno sconto
 */
router.put('/:discountId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { discountId } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    const discount = await discountService.updateDiscount(discountId, updates);

    res.json({
      success: true,
      message: 'Discount updated successfully',
      data: { discount }
    });
  } catch (error) {
    console.error('Error updating discount:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * DELETE /api/discounts/:discountId
 * Elimina uno sconto
 */
router.delete('/:discountId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { discountId } = req.params;
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    await discountService.deleteDiscount(discountId);

    res.json({
      success: true,
      message: 'Discount deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting discount:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/discounts/black-friday/stats
 * Ottieni statistiche Black Friday per il venditore
 */
router.get('/black-friday/stats', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const year = req.query.year ? parseInt(req.query.year as string) : undefined;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const isSeller = user.role === 'company' || user.role === 'casual_seller';
    
    if (!isSeller) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const discountService = DiscountService.getInstance(pool);
    const stats = await discountService.getBlackFridayStats(
      user.id,
      user.role === 'company' ? 'company' : 'casual_seller',
      year
    );

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error retrieving Black Friday stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;


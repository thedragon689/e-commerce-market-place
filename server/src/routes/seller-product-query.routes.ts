import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { Pool } from 'pg';
import { DiscountService } from '../services/discount.service';

const router = Router();

let pool: Pool;

export const initializeSellerProductQueryRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  return router;
};

/**
 * GET /api/seller/products
 * Query avanzata prodotti venditore con filtri e ordinamento
 */
router.get('/products', authMiddleware, async (req: Request, res: Response) => {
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
        message: 'Access denied. Only sellers can query their products'
      });
    }

    // Estrai parametri query
    const {
      sort_by = 'created_at',
      sort_order = 'desc',
      min_price,
      max_price,
      category,
      status,
      search,
      page = 1,
      limit = 20
    } = req.query;

    // Validazione ordinamento
    const validSortFields = ['created_at', 'updated_at', 'price', 'name'];
    const sortBy = validSortFields.includes(sort_by as string) ? sort_by : 'created_at';
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';

    // Costruzione query
    let query = `
      SELECT 
        p.*,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 1;

    // Filtro per venditore
    if (user.role === 'company') {
      query += ` AND p.company_id = $${paramCount}`;
      params.push(user.id);
      paramCount++;
    } else if (user.role === 'casual_seller') {
      query += ` AND p.seller_id = $${paramCount}`;
      params.push(user.id);
      paramCount++;
    }

    // Filtro per prezzo minimo
    if (min_price) {
      query += ` AND p.price >= $${paramCount}`;
      params.push(parseFloat(min_price as string));
      paramCount++;
    }

    // Filtro per prezzo massimo
    if (max_price) {
      query += ` AND p.price <= $${paramCount}`;
      params.push(parseFloat(max_price as string));
      paramCount++;
    }

    // Filtro per categoria
    if (category) {
      query += ` AND p.category_id = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    // Filtro per stato
    if (status) {
      query += ` AND p.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    } else {
      // Default: solo attivi
      query += ` AND p.status = 'active'`;
    }

    // Ricerca per nome
    if (search) {
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      params.push(`%${search}%`, `%${search}%`);
      paramCount += 2;
    }

    // Ordinamento
    query += ` ORDER BY p.${sortBy} ${sortDirection}`;

    // Paginazione
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(parseInt(limit as string), offset);

    // Query per conteggio totale
    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) FROM')
      .replace(/ORDER BY[\s\S]*?$/, '');
    
    const [productsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, -2))
    ]);

    // Applica sconti ai prodotti se disponibili
    const discountService = DiscountService.getInstance(pool);
    const productsWithDiscounts = await Promise.all(
      productsResult.rows.map(async (product) => {
        const discount = await discountService.getApplicableDiscount(product.id);
        
        if (discount) {
          const calculation = await discountService.calculateDiscountedPrice(
            product.id,
            parseFloat(product.price)
          );
          
          return {
            ...product,
            discount: calculation.discount,
            original_price: product.price,
            discounted_price: calculation.discountedPrice,
            discount_amount: calculation.discountAmount
          };
        }
        
        return product;
      })
    );

    res.json({
      success: true,
      data: {
        products: productsWithDiscounts,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: parseInt(countResult.rows[0].count),
          pages: Math.ceil(parseInt(countResult.rows[0].count) / parseInt(limit as string))
        },
        filters: {
          sort_by: sortBy,
          sort_order: sort_order,
          min_price,
          max_price,
          category,
          status,
          search
        }
      }
    });
  } catch (error) {
    console.error('Error querying products:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/seller/products/stats
 * Ottieni statistiche prodotti venditore
 */
router.get('/products/stats', authMiddleware, async (req: Request, res: Response) => {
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

    // Determina campo seller
    const sellerField = user.role === 'company' ? 'company_id' : 'seller_id';

    // Query statistiche
    const statsQuery = `
      SELECT 
        COUNT(*) as total_products,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_products,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_products,
        SUM(CASE WHEN stock_quantity = 0 OR stock_quantity < min_stock THEN 1 ELSE 0 END) as low_stock,
        AVG(price) as average_price,
        MIN(price) as min_price,
        MAX(price) as max_price,
        SUM(price * stock_quantity) as total_inventory_value
      FROM products
      WHERE ${sellerField} = $1
    `;

    const result = await pool.query(statsQuery, [user.id]);

    res.json({
      success: true,
      data: {
        stats: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Error retrieving product stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/seller/products/categories
 * Ottieni prodotti raggruppati per categoria
 */
router.get('/products/categories', authMiddleware, async (req: Request, res: Response) => {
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

    const sellerField = user.role === 'company' ? 'company_id' : 'seller_id';

    const query = `
      SELECT 
        c.name as category_name,
        c.id as category_id,
        COUNT(p.id) as product_count,
        AVG(p.price) as average_price,
        MIN(p.price) as min_price,
        MAX(p.price) as max_price
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.${sellerField} = $1
      GROUP BY c.name, c.id
      ORDER BY product_count DESC
    `;

    const result = await pool.query(query, [user.id]);

    res.json({
      success: true,
      data: {
        categories: result.rows
      }
    });
  } catch (error) {
    console.error('Error retrieving products by category:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;


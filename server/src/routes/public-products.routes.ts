import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { DiscountService } from '../services/discount.service';

const router = Router();

let pool: Pool;

export const initializePublicProductsRoutes = (postgresPool: Pool) => {
  pool = postgresPool;
  return router;
};

/**
 * GET /api/public/products
 * Ottieni tutti i prodotti pubblici con informazioni dettagliate e sconti
 * Accessibile pubblicamente senza autenticazione
 */
router.get('/products', async (req: Request, res: Response) => {
  try {
    const {
      category,
      min_price,
      max_price,
      search,
      sort_by = 'created_at',
      sort_order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    // Validazione ordinamento
    const validSortFields = ['created_at', 'updated_at', 'price', 'name', 'popularity'];
    const sortBy = validSortFields.includes(sort_by as string) ? sort_by : 'created_at';
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';

    // Costruzione query base
    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        comp.company_name as seller_name,
        comp.city as seller_city,
        comp.country as seller_country,
        CASE 
          WHEN p.company_id IS NOT NULL THEN 'company'
          WHEN p.seller_id IS NOT NULL THEN 'casual_seller'
          ELSE NULL
        END as seller_type
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN companies comp ON p.company_id = comp.id
      WHERE p.status = 'active' AND p.is_active = TRUE
    `;

    const params: any[] = [];
    let paramCount = 1;

    // Filtro categoria
    if (category) {
      query += ` AND p.category_id = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    // Filtro prezzo minimo
    if (min_price) {
      query += ` AND p.price >= $${paramCount}`;
      params.push(parseFloat(min_price as string));
      paramCount++;
    }

    // Filtro prezzo massimo
    if (max_price) {
      query += ` AND p.price <= $${paramCount}`;
      params.push(parseFloat(max_price as string));
      paramCount++;
    }

    // Ricerca
    if (search) {
      query += ` AND (
        p.name ILIKE $${paramCount} 
        OR p.description ILIKE $${paramCount}
        OR p.short_description ILIKE $${paramCount}
      )`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      paramCount += 3;
    }

    // Ordinamento
    query += ` ORDER BY p.${sortBy} ${sortDirection}`;

    // Paginazione
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(parseInt(limit as string), offset);

    // Query per conteggio
    const countQuery = query.replace(/SELECT[\s\S]*?FROM/, 'SELECT COUNT(*) FROM')
      .replace(/ORDER BY[\s\S]*$/, '');

    const [productsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, -2))
    ]);

    // Applica sconti ai prodotti se disponibili
    const discountService = DiscountService.getInstance(pool);
    const productsWithDiscounts = await Promise.all(
      productsResult.rows.map(async (product) => {
        try {
          const discount = await discountService.getApplicableDiscount(product.id);
          
          if (discount) {
            const calculation = await discountService.calculateDiscountedPrice(
              product.id,
              parseFloat(product.price)
            );
            
            return {
              ...product,
              discount_info: {
                id: discount.id,
                discount_type: discount.discount_type,
                discount_value: discount.discount_value,
                is_black_friday: discount.is_black_friday,
                campaign_name: discount.campaign_name,
                promotion_code: discount.promotion_code
              },
              original_price: parseFloat(product.price),
              discounted_price: calculation.discountedPrice,
              discount_amount: calculation.discountAmount,
              discount_percentage: discount.discount_type === 'percentage' 
                ? discount.discount_value 
                : Math.round((calculation.discountAmount / parseFloat(product.price)) * 100)
            };
          }
          
          return {
            ...product,
            original_price: parseFloat(product.price),
            discounted_price: null,
            discount_amount: 0,
            discount_percentage: null
          };
        } catch (error) {
          console.error(`Error applying discount to product ${product.id}:`, error);
          return {
            ...product,
            original_price: parseFloat(product.price),
            discounted_price: null,
            discount_amount: 0,
            discount_percentage: null
          };
        }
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
          search
        }
      }
    });
  } catch (error) {
    console.error('Error retrieving public products:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/public/products/featured
 * Ottieni prodotti in evidenza con sconti
 */
router.get('/products/featured', async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit || 12;

    const query = `
      SELECT 
        p.*,
        c.name as category_name,
        comp.company_name as seller_name,
        comp.city as seller_city,
        comp.country as seller_country
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN companies comp ON p.company_id = comp.id
      WHERE p.status = 'active' 
        AND p.is_active = TRUE
        AND p.featured = TRUE
      ORDER BY p.created_at DESC
      LIMIT $1
    `;

    const result = await pool.query(query, [limit]);

    // Applica sconti
    const discountService = DiscountService.getInstance(pool);
    const productsWithDiscounts = await Promise.all(
      result.rows.map(async (product) => {
        const discount = await discountService.getApplicableDiscount(product.id);
        
        if (discount) {
          const calculation = await discountService.calculateDiscountedPrice(
            product.id,
            parseFloat(product.price)
          );
          
          return {
            ...product,
            discount_info: discount,
            original_price: parseFloat(product.price),
            discounted_price: calculation.discountedPrice,
            discount_amount: calculation.discountAmount,
            discount_percentage: discount.discount_type === 'percentage' 
              ? discount.discount_value 
              : Math.round((calculation.discountAmount / parseFloat(product.price)) * 100)
          };
        }
        
        return {
          ...product,
          original_price: parseFloat(product.price),
          discounted_price: null,
          discount_amount: 0,
          discount_percentage: null
        };
      })
    );

    res.json({
      success: true,
      data: { products: productsWithDiscounts }
    });
  } catch (error) {
    console.error('Error retrieving featured products:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/public/products/:productId
 * Ottieni dettaglio prodotto singolo
 */
router.get('/products/:productId', async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;

    const query = `
      SELECT 
        p.*,
        c.name as category_name,
        c.description as category_description,
        comp.company_name as seller_name,
        comp.contact_person as seller_contact,
        comp.phone as seller_phone,
        comp.email as seller_email,
        comp.city as seller_city,
        comp.country as seller_country,
        comp.description as seller_description,
        comp.logo_url as seller_logo
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN companies comp ON p.company_id = comp.id
      WHERE p.id = $1 AND p.status = 'active'
    `;

    const result = await pool.query(query, [productId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = result.rows[0];

    // Applica sconti
    const discountService = DiscountService.getInstance(pool);
    const discount = await discountService.getApplicableDiscount(productId);
    
    if (discount) {
      const calculation = await discountService.calculateDiscountedPrice(
        productId,
        parseFloat(product.price)
      );
      
      return res.json({
        success: true,
        data: {
          product: {
            ...product,
            discount_info: discount,
            original_price: parseFloat(product.price),
            discounted_price: calculation.discountedPrice,
            discount_amount: calculation.discountAmount,
            discount_percentage: discount.discount_type === 'percentage' 
              ? discount.discount_value 
              : Math.round((calculation.discountAmount / parseFloat(product.price)) * 100)
          }
        }
      });
    }

    res.json({
      success: true,
      data: {
        product: {
          ...product,
          original_price: parseFloat(product.price),
          discounted_price: null,
          discount_amount: 0,
          discount_percentage: null
        }
      }
    });
  } catch (error) {
    console.error('Error retrieving product:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/public/categories
 * Ottieni tutte le categorie
 */
router.get('/categories', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, name, slug, description, image FROM categories WHERE is_active = TRUE ORDER BY sort_order, name'
    );

    res.json({
      success: true,
      data: { categories: result.rows }
    });
  } catch (error) {
    console.error('Error retrieving categories:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;


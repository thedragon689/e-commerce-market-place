import express, { Request, Response } from 'express';

const router = express.Router();

/**
 * GET /api/info/stats
 * Ottieni statistiche generali della piattaforma
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    // TODO: Acquisisci dati reali dal database
    // const totalArtists = await db.query('SELECT COUNT(*) FROM artists');
    // const totalProducts = await db.query('SELECT COUNT(*) FROM products');
    
    const stats = {
      totalArtists: 50,
      totalProducts: 500,
      totalOrders: 1200,
      totalUsers: 850,
      totalSales: 125000,
      avgRating: 4.7
    };
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics'
    });
  }
});

/**
 * GET /api/info/categories
 * Ottieni categorie con conteggio prodotti
 */
router.get('/categories', async (req: Request, res: Response) => {
  try {
    // TODO: Query reale
    const categories = [
      { id: '1', name: 'Ceramica', slug: 'ceramica', count: 45 },
      { id: '2', name: 'Artigianato', slug: 'artigianato', count: 120 },
      { id: '3', name: 'Arte', slug: 'arte', count: 80 },
      { id: '4', name: 'Design', slug: 'design', count: 65 }
    ];
    
    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories'
    });
  }
});

/**
 * GET /api/info/vendors
 * Ottieni lista venditori con statistiche
 */
router.get('/vendors', async (req: Request, res: Response) => {
  try {
    // TODO: Query reale dal database
    const vendors = [
      {
        id: 'V01',
        name: 'Atelier TerraViva',
        type: 'collettivo',
        location: 'Firenze',
        rating: 4.8,
        productsCount: 45,
        verified: true
      }
    ];
    
    res.json({
      success: true,
      data: { vendors }
    });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vendors'
    });
  }
});

export default router;


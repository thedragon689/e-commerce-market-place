import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

const router = express.Router();

// Helper per verificare token
const verifyToken = (req: Request, res: Response, next: Function) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ success: false, message: 'Token mancante' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    (req as any).user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token non valido' });
  }
};

/**
 * GET /api/dashboard/company/stats
 * Ottieni statistiche dashboard azienda
 */
router.get('/company/stats', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock data - da collegare al database
    const stats = {
      totalProducts: 45,
      activeProducts: 38,
      totalSales: 234,
      monthlySales: 28,
      totalRevenue: 15680.50,
      monthlyRevenue: 2340.75,
      totalOrders: 234,
      pendingOrders: 12,
      completedOrders: 198,
      averageOrderValue: 67.05,
      customerCount: 156,
      newCustomersThisMonth: 23,
      conversionRate: 3.2,
      returnRate: 2.1
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error fetching company stats:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * GET /api/dashboard/seller/stats
 * Ottieni statistiche dashboard venditore
 */
router.get('/seller/stats', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock data - da collegare al database
    const stats = {
      totalProducts: 15,
      activeProducts: 12,
      totalSales: 87,
      monthlySales: 8,
      totalRevenue: 3420.50,
      monthlyRevenue: 420.75,
      totalOrders: 87,
      pendingOrders: 3,
      completedOrders: 78,
      averageOrderValue: 39.32,
      rating: 4.8,
      totalReviews: 45,
      customerSatisfaction: 92
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error fetching seller stats:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * GET /api/dashboard/company/products
 * Ottieni prodotti azienda
 */
router.get('/company/products', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock products - da collegare al database
    const products = [
      {
        id: '1',
        name: 'Vaso Ceramica Raku',
        description: 'Vaso in ceramica Raku con smalto opaco',
        price: 45.00,
        stock: 8,
        status: 'active',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Quadro "Abstract"',
        description: 'Quadro astratto in acrilico',
        price: 120.00,
        stock: 5,
        status: 'active',
        createdAt: new Date().toISOString()
      }
    ];

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Error fetching company products:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * GET /api/dashboard/seller/products
 * Ottieni prodotti venditore
 */
router.get('/seller/products', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock products - da collegare al database
    const products = [
      {
        id: '1',
        name: 'Bracciale Artigianale',
        description: 'Bracciale fatto a mano in argento',
        price: 35.00,
        stock: 12,
        status: 'active',
        createdAt: new Date().toISOString()
      }
    ];

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Error fetching seller products:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * GET /api/dashboard/company/orders
 * Ottieni ordini azienda
 */
router.get('/company/orders', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock orders - da collegare al database
    const orders = [
      {
        id: 'ORD-001',
        customer: 'Mario Rossi',
        total: 120.00,
        status: 'pending',
        items: 2,
        createdAt: new Date().toISOString(),
        shippingAddress: 'Via Roma 123, Milano'
      }
    ];

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Error fetching company orders:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * GET /api/dashboard/seller/orders
 * Ottieni ordini venditore
 */
router.get('/seller/orders', verifyToken, (req: Request, res: Response) => {
  try {
    // Mock orders - da collegare al database
    const orders = [
      {
        id: 'ORD-002',
        customer: 'Giulia Verdi',
        total: 35.00,
        status: 'delivered',
        items: 1,
        createdAt: new Date().toISOString(),
        shippingAddress: 'Via Garibaldi 456, Roma'
      }
    ];

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Error fetching seller orders:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

export default router;


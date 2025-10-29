import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

const router = express.Router();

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
 * GET /api/seller/settings
 * Ottieni impostazioni venditore
 */
router.get('/settings', verifyToken, async (req: Request, res: Response) => {
  try {
    const sellerId = (req as any).user.sellerId || (req as any).user.userId;

    const result = await pool.query(
      `SELECT first_name, last_name, email, phone, address, city, 
              country, postal_code, description
       FROM casual_sellers WHERE id = $1`,
      [sellerId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Venditore non trovato' });
    }

    const seller = result.rows[0];
    
    res.json({
      success: true,
      data: {
        firstName: seller.first_name,
        lastName: seller.last_name,
        email: seller.email,
        phone: seller.phone,
        address: seller.address,
        city: seller.city,
        country: seller.country,
        postalCode: seller.postal_code,
        description: seller.description || ''
      }
    });
  } catch (error) {
    console.error('Error fetching seller settings:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

/**
 * PUT /api/seller/settings
 * Aggiorna impostazioni venditore
 */
router.put('/settings', verifyToken, async (req: Request, res: Response) => {
  try {
    const sellerId = (req as any).user.sellerId || (req as any).user.userId;
    const { firstName, lastName, email, phone, address, city, country, postalCode, description } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
    }

    await pool.query(
      `UPDATE casual_sellers
       SET first_name = $1, last_name = $2, email = $3, phone = $4,
           address = $5, city = $6, country = $7, postal_code = $8,
           description = $9, updated_at = NOW()
       WHERE id = $10`,
      [firstName, lastName, email, phone, address, city, country, postalCode, description, sellerId]
    );

    res.json({
      success: true,
      message: 'Impostazioni venditore aggiornate con successo',
      data: { firstName, lastName, email, phone, address, city, country, postalCode, description }
    });
  } catch (error) {
    console.error('Error updating seller settings:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

export default router;


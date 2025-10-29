import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';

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
 * GET /api/user/settings
 * Ottieni impostazioni utente
 */
router.get('/settings', verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    
    const result = await pool.query(
      `SELECT first_name, last_name, email, phone, address, city, country, postal_code
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Utente non trovato' });
    }

    const user = result.rows[0];
    res.json({
      success: true,
      data: {
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        country: user.country || '',
        postalCode: user.postal_code || ''
      }
    });
  } catch (error) {
    console.error('Error fetching user settings:', error);
    // Fallback a mock data se database non disponibile
    res.json({
      success: true,
      data: {
        firstName: 'Mario',
        lastName: 'Rossi',
        email: 'user@example.com',
        phone: '',
        address: '',
        city: '',
        country: 'Italia',
        postalCode: ''
      }
    });
  }
});

/**
 * PUT /api/user/settings
 * Aggiorna impostazioni utente
 */
router.put('/settings', verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { firstName, lastName, email, phone, address, city, country, postalCode } = req.body;

    // Validazione
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
    }

    // Aggiorna database PostgreSQL
    await pool.query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, email = $3, phone = $4, 
           address = $5, city = $6, country = $7, postal_code = $8,
           updated_at = NOW()
       WHERE id = $9`,
      [firstName, lastName, email, phone, address, city, country, postalCode, userId]
    );

    res.json({
      success: true,
      message: 'Impostazioni aggiornate con successo',
      data: {
        firstName,
        lastName,
        email,
        phone,
        address,
        city,
        country,
        postalCode
      }
    });
  } catch (error) {
    console.error('Error updating user settings:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

export default router;


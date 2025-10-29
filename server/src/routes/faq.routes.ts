import express, { Request, Response } from 'express';
import { query } from '../config/database';

const router = express.Router();

/**
 * GET /api/faq
 * Ottieni tutte le FAQ
 */
router.get('/', (req: Request, res: Response) => {
  try {
    query(`SELECT id, question, answer, category FROM faqs WHERE is_active = true ORDER BY category, id`)
      .then((result: any) => {
        const faqs = result.rows || [];

        res.json({
          success: true,
          data: faqs
        });
      })
      .catch((error) => {
        console.error('Error fetching FAQs:', error);
        res.json({ 
          success: true, 
          data: [] // Ritorna array vuoto se errore
        });
      });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.json({ 
      success: true, 
      data: []
    });
  }
});

/**
 * GET /api/faq/categories
 * Ottieni categorie FAQ con conteggio
 */
router.get('/categories', (req: Request, res: Response) => {
  try {
    const db = new Database('./database/artisthub.db', { verbose: console.log });

    const categories = db.prepare(`
      SELECT category, COUNT(*) as count
      FROM faqs
      WHERE is_active = 1
      GROUP BY category
      ORDER BY count DESC
    `).all();

    db.close();

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching FAQ categories:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Errore server',
      data: []
    });
  }
});

/**
 * GET /api/faq/search
 * Cerca nelle FAQ
 */
router.get('/search', (req: Request, res: Response) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ success: false, message: 'Query mancante' });
    }

    const db = new Database('./database/artisthub.db', { verbose: console.log });

    const faqs = db.prepare(`
      SELECT id, question, answer, category
      FROM faqs
      WHERE is_active = 1
        AND (question LIKE ? OR answer LIKE ?)
      ORDER BY category
    `).all(`%${query}%`, `%${query}%`);

    db.close();

    res.json({
      success: true,
      data: faqs
    });
  } catch (error) {
    console.error('Error searching FAQs:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

export default router;


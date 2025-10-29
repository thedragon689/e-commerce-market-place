import express, { Request, Response } from 'express';
import { query } from '../config/database';

const router = express.Router();

/**
 * GET /api/help-center/topics
 * Ottieni topic del centro assistenza
 */
router.get('/topics', (req: Request, res: Response) => {
  try {
    const db = new Database('./database/artisthub.db', { verbose: console.log });

    const topics = db.prepare(`
      SELECT id, title, description, icon, category, is_available
      FROM help_topics
      WHERE is_active = 1
      ORDER BY category, id
    `).all();

    db.close();

    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    console.error('Error fetching help topics:', error);
    
    // Se non esistono nel database, ritorna mock data
    const mockTopics = [
      { id: 'getting-started', title: 'Inizia qui', description: 'Tutto quello che devi sapere per iniziare', category: 'getting-started', isAvailable: true },
      { id: 'account', title: 'Gestione Account', description: 'Come gestire il tuo profilo', category: 'account', isAvailable: true },
      { id: 'orders', title: 'Ordini e Tracciamento', description: 'Gestisci i tuoi ordini', category: 'orders', isAvailable: true },
      { id: 'payments', title: 'Pagamenti', description: 'Metodi di pagamento', category: 'payments', isAvailable: true },
      { id: 'shipping', title: 'Spedizioni', description: 'Info su spedizioni', category: 'shipping', isAvailable: true },
      { id: 'returns', title: 'Resi e Rimborsi', description: 'Come fare un reso', category: 'returns', isAvailable: true }
    ];
    
    res.json({
      success: true,
      data: mockTopics
    });
  }
});

/**
 * GET /api/help-center/contact
 * Ottieni metodi di contatto
 */
router.get('/contact', (req: Request, res: Response) => {
  try {
    const db = new Database('./database/artisthub.db', { verbose: console.log });

    const contacts = db.prepare(`
      SELECT id, title, description, icon, action, is_available
      FROM help_contact_methods
      WHERE is_active = 1
      ORDER BY id
    `).all();

    db.close();

    res.json({
      success: true,
      data: contacts
    });
  } catch (error) {
    console.error('Error fetching contact methods:', error);
    
    // Mock data se non esistono nel database
    const mockContacts = [
      { id: 'email', title: 'Email Support', description: 'support@artisthub.com', action: 'Invia Email', isAvailable: true },
      { id: 'phone', title: 'Supporto Telefonico', description: '+39 02 1234 5678', action: 'Chiama Ora', isAvailable: true },
      { id: 'chat', title: 'Chat Live', description: 'Chat online', action: 'Avvia Chat', isAvailable: true }
    ];
    
    res.json({
      success: true,
      data: mockContacts
    });
  }
});

/**
 * POST /api/help-center/submit-request
 * Invia richiesta supporto
 */
router.post('/submit-request', (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
    }

    const db = new Database('./database/artisthub.db', { verbose: console.log });

    // Salva richiesta supporto
    const stmt = db.prepare(`
      INSERT INTO support_requests (name, email, subject, message, status, created_at)
      VALUES (?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP)
    `);

    stmt.run(name, email, subject, message);

    db.close();

    res.json({
      success: true,
      message: 'Richiesta inviata con successo! Ti contatteremo a breve.'
    });
  } catch (error) {
    console.error('Error submitting support request:', error);
    res.status(500).json({ success: false, message: 'Errore server' });
  }
});

export default router;


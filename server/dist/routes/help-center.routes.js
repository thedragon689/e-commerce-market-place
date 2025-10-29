"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get('/topics', (req, res) => {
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
    }
    catch (error) {
        console.error('Error fetching help topics:', error);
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
router.get('/contact', (req, res) => {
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
    }
    catch (error) {
        console.error('Error fetching contact methods:', error);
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
router.post('/submit-request', (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
        }
        const db = new Database('./database/artisthub.db', { verbose: console.log });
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
    }
    catch (error) {
        console.error('Error submitting support request:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=help-center.routes.js.map
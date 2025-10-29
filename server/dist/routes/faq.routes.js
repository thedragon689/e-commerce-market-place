"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const database_1 = require("../config/database");
const router = express_1.default.Router();
router.get('/', (req, res) => {
    try {
        (0, database_1.query)(`SELECT id, question, answer, category FROM faqs WHERE is_active = true ORDER BY category, id`)
            .then((result) => {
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
                data: []
            });
        });
    }
    catch (error) {
        console.error('Error fetching FAQs:', error);
        res.json({
            success: true,
            data: []
        });
    }
});
router.get('/categories', (req, res) => {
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
    }
    catch (error) {
        console.error('Error fetching FAQ categories:', error);
        res.status(500).json({
            success: false,
            message: 'Errore server',
            data: []
        });
    }
});
router.get('/search', (req, res) => {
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
    }
    catch (error) {
        console.error('Error searching FAQs:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=faq.routes.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const database_1 = require("../config/database");
const router = express_1.default.Router();
router.get('/', async (req, res) => {
    try {
        const result = await (0, database_1.query)(`
      SELECT id, name, slug, description, image, is_active, sort_order
      FROM categories
      WHERE is_active = true
      ORDER BY sort_order ASC, name ASC
    `);
        res.json({
            success: true,
            data: result.rows || []
        });
    }
    catch (error) {
        console.error('❌ Error fetching categories:', error);
        const fallbackCategories = [
            { id: 'all', name: 'Tutti', slug: 'all', description: 'Tutte le categorie', is_active: true, sort_order: 0 },
            { id: 'A1', name: 'Arte', slug: 'art', description: 'Opere artistiche originali e stampe', is_active: true, sort_order: 1 },
            { id: 'P1', name: 'Ceramica', slug: 'pottery', description: 'Ceramiche, vasi, ciotole, piatti', is_active: true, sort_order: 2 },
            { id: 'C1', name: 'Artigianato', slug: 'craft', description: 'Oggetti artigianali, gioielli, tessili', is_active: true, sort_order: 3 },
            { id: 'K1', name: 'Cucina', slug: 'kitchen', description: 'Accessori da cucina, utensili', is_active: true, sort_order: 4 },
            { id: 'T1', name: 'Tecnologia', slug: 'technology', description: 'Elettronica, gadget tecnologici', is_active: true, sort_order: 5 },
            { id: 'F1', name: 'Moda', slug: 'fashion', description: 'Abbigliamento, accessori moda', is_active: true, sort_order: 6 },
            { id: 'H1', name: 'Casa & Giardino', slug: 'home-garden', description: 'Arredamento, decorazioni', is_active: true, sort_order: 7 },
            { id: 'S1', name: 'Sport & Outdoor', slug: 'sports-outdoors', description: 'Attrezzature sportive', is_active: true, sort_order: 8 },
            { id: 'B1', name: 'Libri & Media', slug: 'books-media', description: 'Libri, musica, film', is_active: true, sort_order: 9 },
            { id: 'H2', name: 'Salute & Bellezza', slug: 'health-beauty', description: 'Prodotti per salute e bellezza', is_active: true, sort_order: 10 },
            { id: 'A2', name: 'Automotive', slug: 'automotive', description: 'Accessori auto, moto', is_active: true, sort_order: 11 },
            { id: 'T2', name: 'Giochi & Giocattoli', slug: 'toys-games', description: 'Giochi, giocattoli', is_active: true, sort_order: 12 }
        ];
        res.json({
            success: true,
            data: fallbackCategories,
            message: 'Using fallback categories (database unavailable)'
        });
    }
});
router.post('/', async (req, res) => {
    try {
        const { id, name, slug, description, image, is_active = true, sort_order = 0 } = req.body;
        if (!id || !name || !slug) {
            return res.status(400).json({
                success: false,
                message: 'id, name e slug sono obbligatori'
            });
        }
        const result = await (0, database_1.query)(`
      INSERT INTO categories (id, name, slug, description, image, is_active, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [id, name, slug, description || null, image || null, is_active, sort_order]);
        res.json({
            success: true,
            data: result.rows[0],
            message: 'Categoria creata con successo'
        });
    }
    catch (error) {
        console.error('❌ Error creating category:', error);
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Una categoria con questo ID o slug esiste già'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Errore nella creazione della categoria'
        });
    }
});
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, slug, description, image, is_active, sort_order } = req.body;
        const result = await (0, database_1.query)(`
      UPDATE categories
      SET name = COALESCE($1, name),
          slug = COALESCE($2, slug),
          description = COALESCE($3, description),
          image = COALESCE($4, image),
          is_active = COALESCE($5, is_active),
          sort_order = COALESCE($6, sort_order),
          updated_at = NOW()
      WHERE id = $7
      RETURNING *
    `, [name, slug, description, image, is_active, sort_order, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Categoria non trovata'
            });
        }
        res.json({
            success: true,
            data: result.rows[0],
            message: 'Categoria aggiornata con successo'
        });
    }
    catch (error) {
        console.error('❌ Error updating category:', error);
        res.status(500).json({
            success: false,
            message: 'Errore nell\'aggiornamento della categoria'
        });
    }
});
exports.default = router;
//# sourceMappingURL=categories.routes.js.map
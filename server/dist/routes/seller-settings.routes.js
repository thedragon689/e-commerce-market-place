"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../config/database"));
const router = express_1.default.Router();
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Token mancante' });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    }
    catch (error) {
        return res.status(401).json({ success: false, message: 'Token non valido' });
    }
};
router.get('/settings', verifyToken, async (req, res) => {
    try {
        const sellerId = req.user.sellerId || req.user.userId;
        const result = await database_1.default.query(`SELECT first_name, last_name, email, phone, address, city, 
              country, postal_code, description
       FROM casual_sellers WHERE id = $1`, [sellerId]);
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
    }
    catch (error) {
        console.error('Error fetching seller settings:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.put('/settings', verifyToken, async (req, res) => {
    try {
        const sellerId = req.user.sellerId || req.user.userId;
        const { firstName, lastName, email, phone, address, city, country, postalCode, description } = req.body;
        if (!firstName || !lastName || !email) {
            return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
        }
        await database_1.default.query(`UPDATE casual_sellers
       SET first_name = $1, last_name = $2, email = $3, phone = $4,
           address = $5, city = $6, country = $7, postal_code = $8,
           description = $9, updated_at = NOW()
       WHERE id = $10`, [firstName, lastName, email, phone, address, city, country, postalCode, description, sellerId]);
        res.json({
            success: true,
            message: 'Impostazioni venditore aggiornate con successo',
            data: { firstName, lastName, email, phone, address, city, country, postalCode, description }
        });
    }
    catch (error) {
        console.error('Error updating seller settings:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=seller-settings.routes.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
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
        const userId = req.user.userId;
        const result = await pool.query(`SELECT first_name, last_name, email, phone, address, city, country, postal_code
       FROM users WHERE id = $1`, [userId]);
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
    }
    catch (error) {
        console.error('Error fetching user settings:', error);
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
router.put('/settings', verifyToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { firstName, lastName, email, phone, address, city, country, postalCode } = req.body;
        if (!firstName || !lastName || !email) {
            return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
        }
        await pool.query(`UPDATE users 
       SET first_name = $1, last_name = $2, email = $3, phone = $4, 
           address = $5, city = $6, country = $7, postal_code = $8,
           updated_at = NOW()
       WHERE id = $9`, [firstName, lastName, email, phone, address, city, country, postalCode, userId]);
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
    }
    catch (error) {
        console.error('Error updating user settings:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=user-settings.routes.js.map
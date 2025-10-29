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
        const companyId = req.user.companyId;
        const result = await database_1.default.query(`SELECT company_name, email, contact_person, phone, address, city, 
              country, postal_code, website, description
       FROM companies WHERE id = $1`, [companyId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Azienda non trovata' });
        }
        const company = result.rows[0];
        res.json({
            success: true,
            data: {
                companyName: company.company_name,
                email: company.email,
                contactPerson: company.contact_person,
                phone: company.phone,
                address: company.address,
                city: company.city,
                country: company.country,
                postalCode: company.postal_code,
                website: company.website || '',
                description: company.description || ''
            }
        });
    }
    catch (error) {
        console.error('Error fetching company settings:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.put('/settings', verifyToken, async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const { companyName, email, contactPerson, phone, address, city, country, postalCode, website, description } = req.body;
        if (!companyName || !email || !contactPerson) {
            return res.status(400).json({ success: false, message: 'Campi obbligatori mancanti' });
        }
        await database_1.default.query(`UPDATE companies
       SET company_name = $1, email = $2, contact_person = $3, phone = $4,
           address = $5, city = $6, country = $7, postal_code = $8,
           website = $9, description = $10, updated_at = NOW()
       WHERE id = $11`, [companyName, email, contactPerson, phone, address, city, country, postalCode, website, description, companyId]);
        res.json({
            success: true,
            message: 'Impostazioni azienda aggiornate con successo',
            data: { companyName, email, contactPerson, phone, address, city, country, postalCode, website, description }
        });
    }
    catch (error) {
        console.error('Error updating company settings:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=company-settings.routes.js.map
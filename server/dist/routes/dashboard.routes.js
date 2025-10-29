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
router.get('/company/stats', verifyToken, (req, res) => {
    try {
        const stats = {
            totalProducts: 45,
            activeProducts: 38,
            totalSales: 234,
            monthlySales: 28,
            totalRevenue: 15680.50,
            monthlyRevenue: 2340.75,
            totalOrders: 234,
            pendingOrders: 12,
            completedOrders: 198,
            averageOrderValue: 67.05,
            customerCount: 156,
            newCustomersThisMonth: 23,
            conversionRate: 3.2,
            returnRate: 2.1
        };
        res.json({
            success: true,
            data: { stats }
        });
    }
    catch (error) {
        console.error('Error fetching company stats:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.get('/seller/stats', verifyToken, (req, res) => {
    try {
        const stats = {
            totalProducts: 15,
            activeProducts: 12,
            totalSales: 87,
            monthlySales: 8,
            totalRevenue: 3420.50,
            monthlyRevenue: 420.75,
            totalOrders: 87,
            pendingOrders: 3,
            completedOrders: 78,
            averageOrderValue: 39.32,
            rating: 4.8,
            totalReviews: 45,
            customerSatisfaction: 92
        };
        res.json({
            success: true,
            data: { stats }
        });
    }
    catch (error) {
        console.error('Error fetching seller stats:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.get('/company/products', verifyToken, (req, res) => {
    try {
        const products = [
            {
                id: '1',
                name: 'Vaso Ceramica Raku',
                description: 'Vaso in ceramica Raku con smalto opaco',
                price: 45.00,
                stock: 8,
                status: 'active',
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                name: 'Quadro "Abstract"',
                description: 'Quadro astratto in acrilico',
                price: 120.00,
                stock: 5,
                status: 'active',
                createdAt: new Date().toISOString()
            }
        ];
        res.json({
            success: true,
            data: { products }
        });
    }
    catch (error) {
        console.error('Error fetching company products:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.get('/seller/products', verifyToken, (req, res) => {
    try {
        const products = [
            {
                id: '1',
                name: 'Bracciale Artigianale',
                description: 'Bracciale fatto a mano in argento',
                price: 35.00,
                stock: 12,
                status: 'active',
                createdAt: new Date().toISOString()
            }
        ];
        res.json({
            success: true,
            data: { products }
        });
    }
    catch (error) {
        console.error('Error fetching seller products:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.get('/company/orders', verifyToken, (req, res) => {
    try {
        const orders = [
            {
                id: 'ORD-001',
                customer: 'Mario Rossi',
                total: 120.00,
                status: 'pending',
                items: 2,
                createdAt: new Date().toISOString(),
                shippingAddress: 'Via Roma 123, Milano'
            }
        ];
        res.json({
            success: true,
            data: { orders }
        });
    }
    catch (error) {
        console.error('Error fetching company orders:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
router.get('/seller/orders', verifyToken, (req, res) => {
    try {
        const orders = [
            {
                id: 'ORD-002',
                customer: 'Giulia Verdi',
                total: 35.00,
                status: 'delivered',
                items: 1,
                createdAt: new Date().toISOString(),
                shippingAddress: 'Via Garibaldi 456, Roma'
            }
        ];
        res.json({
            success: true,
            data: { orders }
        });
    }
    catch (error) {
        console.error('Error fetching seller orders:', error);
        res.status(500).json({ success: false, message: 'Errore server' });
    }
});
exports.default = router;
//# sourceMappingURL=dashboard.routes.js.map
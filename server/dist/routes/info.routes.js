"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get('/stats', async (req, res) => {
    try {
        const stats = {
            totalArtists: 50,
            totalProducts: 500,
            totalOrders: 1200,
            totalUsers: 850,
            totalSales: 125000,
            avgRating: 4.7
        };
        res.json({
            success: true,
            data: { stats }
        });
    }
    catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics'
        });
    }
});
router.get('/categories', async (req, res) => {
    try {
        const categories = [
            { id: '1', name: 'Ceramica', slug: 'ceramica', count: 45 },
            { id: '2', name: 'Artigianato', slug: 'artigianato', count: 120 },
            { id: '3', name: 'Arte', slug: 'arte', count: 80 },
            { id: '4', name: 'Design', slug: 'design', count: 65 }
        ];
        res.json({
            success: true,
            data: { categories }
        });
    }
    catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories'
        });
    }
});
router.get('/vendors', async (req, res) => {
    try {
        const vendors = [
            {
                id: 'V01',
                name: 'Atelier TerraViva',
                type: 'collettivo',
                location: 'Firenze',
                rating: 4.8,
                productsCount: 45,
                verified: true
            }
        ];
        res.json({
            success: true,
            data: { vendors }
        });
    }
    catch (error) {
        console.error('Error fetching vendors:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching vendors'
        });
    }
});
exports.default = router;
//# sourceMappingURL=info.routes.js.map
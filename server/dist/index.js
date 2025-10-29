"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const http_1 = require("http");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const info_routes_1 = __importDefault(require("./routes/info.routes"));
const user_settings_routes_1 = __importDefault(require("./routes/user-settings.routes"));
const company_settings_routes_1 = __importDefault(require("./routes/company-settings.routes"));
const seller_settings_routes_1 = __importDefault(require("./routes/seller-settings.routes"));
const faq_routes_1 = __importDefault(require("./routes/faq.routes"));
const help_center_routes_1 = __importDefault(require("./routes/help-center.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const categories_routes_1 = __importDefault(require("./routes/categories.routes"));
const init_database_1 = require("./config/init-database");
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const PORT = process.env.PORT || 3003;
app.use((0, helmet_1.default)({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: 'Troppe richieste da questo IP, riprova più tardi.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);
const loginLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: 'Troppi tentativi di login, riprova più tardi.'
    },
    skipSuccessfulRequests: true,
});
app.use((0, cors_1.default)({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://yourdomain.com']
        : ['http://localhost:3000'],
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
const publicRoutes = express_1.default.Router();
publicRoutes.get('/products', async (req, res) => {
    try {
        const mockProducts = [
            {
                id: '001',
                name: 'Vaso Raku "Nebbia"',
                price: 45.00,
                original_price: 50.00,
                discounted_price: 45.00,
                discount_percentage: 10,
                short_description: 'Vaso in ceramica Raku con smalto opaco',
                image_urls: ['/prodotti/vaso-raku-nebbia.jpg'],
                category_name: 'Ceramica',
                seller_name: 'Atelier TerraViva',
                seller_city: 'Firenze',
                stock_quantity: 8,
                status: 'active',
                created_at: new Date().toISOString()
            },
            {
                id: '002',
                name: 'Bracciale in lino e rame',
                price: 28.00,
                original_price: 35.00,
                discounted_price: 28.00,
                discount_percentage: 20,
                short_description: 'Bracciale artigianale con filo di rame intrecciato',
                image_urls: ['/prodotti/bracciale-lino-e-rame.jpg'],
                category_name: 'Artigianato',
                seller_name: 'Officina Nomade',
                seller_city: 'Bologna',
                stock_quantity: 12,
                status: 'active',
                created_at: new Date().toISOString()
            },
            {
                id: '003',
                name: 'Mobiletto intagliato "Radici"',
                price: 250.00,
                original_price: 300.00,
                discounted_price: 250.00,
                discount_percentage: 17,
                short_description: 'Mobiletto in legno di recupero con intagli floreali',
                image_urls: ['/prodotti/mobiletto-intagliato-radici.jpg'],
                category_name: 'Artigianato',
                seller_name: 'Nexsite Design Lab',
                seller_city: 'Prato',
                stock_quantity: 2,
                status: 'active',
                created_at: new Date().toISOString()
            }
        ];
        res.json({
            success: true,
            data: {
                products: mockProducts,
                pagination: {
                    page: 1,
                    limit: 24,
                    total: mockProducts.length,
                    pages: 1
                }
            }
        });
    }
    catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching products'
        });
    }
});
publicRoutes.get('/categories', async (req, res) => {
    try {
        const mockCategories = [
            { id: '1', name: 'Ceramica', slug: 'ceramica', description: 'Vasi e oggetti in ceramica' },
            { id: '2', name: 'Artigianato', slug: 'artigianato', description: 'Oggetti artigianali unici' },
            { id: '3', name: 'Arte', slug: 'arte', description: 'Opere d\'arte originali' },
            { id: '4', name: 'Design', slug: 'design', description: 'Oggetti di design' }
        ];
        res.json({
            success: true,
            data: {
                categories: mockCategories
            }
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
app.use('/api/auth', auth_routes_1.default);
app.use('/api/public', publicRoutes);
app.use('/api/info', info_routes_1.default);
app.use('/api/user', user_settings_routes_1.default);
app.use('/api/company', company_settings_routes_1.default);
app.use('/api/seller', seller_settings_routes_1.default);
app.use('/api/faq', faq_routes_1.default);
app.use('/api/help-center', help_center_routes_1.default);
app.use('/api/dashboard', dashboard_routes_1.default);
app.use('/api/categories', categories_routes_1.default);
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint non trovato'
    });
});
app.use((err, req, res, next) => {
    console.error('Errore server:', err);
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Errore interno del server'
            : err.message
    });
});
httpServer.listen(PORT, async () => {
    console.log(`🚀 Server in esecuzione sulla porta ${PORT}`);
    console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
    await (0, init_database_1.initDatabase)();
});
exports.default = app;
//# sourceMappingURL=index.js.map
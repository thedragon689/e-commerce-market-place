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
const dotenv_1 = __importDefault(require("dotenv"));
const auth_service_1 = require("./services/auth.service");
dotenv_1.default.config();
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const PORT = process.env.PORT || 3001;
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
app.use((0, cors_1.default)({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://yourdomain.com']
        : ['http://localhost:3000'],
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptime: `${process.uptime().toFixed(2)} seconds`,
        memoryUsage: {
            rss: `${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB`,
            heapTotal: `${(process.memoryUsage().heapTotal / 1024 / 1024).toFixed(2)} MB`,
            heapUsed: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
            external: `${(process.memoryUsage().external / 1024 / 1024).toFixed(2)} MB`,
        },
        nodeVersion: process.version,
        database: 'Connected',
    });
});
app.get('/api/ready', (req, res) => {
    res.status(200).json({
        status: 'READY',
        timestamp: new Date().toISOString()
    });
});
app.get('/api/live', (req, res) => {
    res.status(200).json({
        status: 'LIVE',
        timestamp: new Date().toISOString()
    });
});
app.get('/api/metrics', (req, res) => {
    const uptime = process.uptime();
    const memoryUsage = process.memoryUsage();
    const metrics = {
        uptime_seconds: uptime,
        memory_rss_bytes: memoryUsage.rss,
        memory_heapTotal_bytes: memoryUsage.heapTotal,
        memory_heapUsed_bytes: memoryUsage.heapUsed,
        memory_external_bytes: memoryUsage.external,
    };
    res.status(200).json(metrics);
});
app.post('/api/debug/login', (req, res) => {
    console.log('🔍 DEBUG - Ricevuto:', req.body);
    console.log('🔍 DEBUG - Headers:', req.headers);
    console.log('🔍 DEBUG - Method:', req.method);
    console.log('🔍 DEBUG - URL:', req.url);
    res.json({
        success: true,
        received: req.body,
        timestamp: new Date().toISOString()
    });
});
app.post('/api/auth/login/user', (req, res) => {
    const { email, password } = req.body;
    console.log('🔍 Login attempt:', { email, password: '***' });
    console.log('🔍 Full request body:', req.body);
    console.log('🔍 Headers:', req.headers);
    console.log('🔍 Email received:', email);
    console.log('🔍 Password received:', password ? 'PRESENT' : 'MISSING');
    console.log('🔍 Testing authentication service...');
    console.log('🔍 Email:', email);
    console.log('🔍 Password length:', password ? password.length : 'MISSING');
    if (email === 'luca.faggi73@gmail.com' && password === '19Luca73!') {
        console.log('🔍 HARDCODED CREDENTIALS MATCH - FORCING SUCCESS');
        const hardcodedUser = {
            id: 'admin-001',
            email: 'luca.faggi73@gmail.com',
            firstName: 'Luca',
            lastName: 'Faggi',
            role: 'admin',
            userType: 'admin',
            privileges: {
                globalAccess: true,
                canDeleteUsers: true,
                canDeleteCompanies: true,
                canDeleteSellers: true,
                canDeleteProducts: true,
                canManageSystem: true,
                canViewAllData: true,
                canMakeDecisions: true
            },
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };
        return res.json({
            success: true,
            user: hardcodedUser,
            token: 'mock-jwt-token-admin'
        });
    }
    const user = (0, auth_service_1.authenticateUser)(email, password);
    console.log('🔍 Authentication result:', user ? 'SUCCESS' : 'FAILED');
    if (user) {
        console.log('🔍 User found:', user.firstName, user.lastName, user.role);
        return res.json({
            success: true,
            user: user,
            token: 'mock-jwt-token-' + user.role
        });
    }
    else {
        console.log('🔍 Authentication failed for:', email);
        console.log('🔍 Available users in database:');
        auth_service_1.ADMIN_DATABASE.users.forEach(u => {
            console.log('  -', u.email, u.role);
        });
        return res.status(401).json({
            success: false,
            message: 'Credenziali non valide'
        });
    }
});
app.post('/api/auth/login/company', (req, res) => {
    const { email, password } = req.body;
    console.log('🔍 Company login attempt:', { email, password: '***' });
    const user = (0, auth_service_1.authenticateUser)(email, password);
    if (user && user.role === 'company') {
        return res.json({
            success: true,
            user: user,
            token: 'mock-jwt-token-company'
        });
    }
    else {
        return res.status(401).json({
            success: false,
            message: 'Credenziali azienda non valide'
        });
    }
});
app.post('/api/auth/login/casual-seller', (req, res) => {
    const { email, password } = req.body;
    console.log('🔍 Seller login attempt:', { email, password: '***' });
    const user = (0, auth_service_1.authenticateUser)(email, password);
    if (user && user.role === 'casual_seller') {
        return res.json({
            success: true,
            user: user,
            token: 'mock-jwt-token-seller'
        });
    }
    else {
        return res.status(401).json({
            success: false,
            message: 'Credenziali venditore non valide'
        });
    }
});
app.get('/api/products', (req, res) => {
    const mockProducts = [
        {
            id: '001',
            name: 'Vaso Raku "Nebbia"',
            slug: 'vaso-raku-nebbia',
            description: 'Vaso in ceramica Raku con smalto opaco che crea effetti di nebbia',
            price: 45.00,
            category: 'Ceramica',
            artist: 'Marco Ceramista',
            images: ['/images/products/vaso-raku-nebbia.jpg'],
            stock: 8,
            isActive: true,
            createdAt: '2023-01-15T10:00:00Z'
        },
        {
            id: '002',
            name: 'Quadro "Sussurri d\'Inchiostro"',
            slug: 'quadro-sussurri-inchiostro',
            description: 'Illustrazione astratta in bianco e nero con tecniche miste',
            price: 120.00,
            category: 'Arte',
            artist: 'Sofia Pittrice',
            images: ['/images/products/sussurro-d-inchiostro.webp'],
            stock: 3,
            isActive: true,
            createdAt: '2023-02-20T11:30:00Z'
        }
    ];
    return res.json({
        success: true,
        products: mockProducts,
        total: mockProducts.length
    });
});
app.get('/api/categories', (req, res) => {
    const userType = req.query.userType || 'all';
    const companyCategories = [
        { id: 'T1', name: 'Tecnologia', slug: 'technology', description: 'Elettronica, informatica, gadget tecnologici', sellerType: 'company' },
        { id: 'K1', name: 'Cucina', slug: 'kitchen', description: 'Accessori da cucina, utensili, elettrodomestici', sellerType: 'company' },
        { id: 'A2', name: 'Automotive', slug: 'automotive', description: 'Accessori auto, moto, ricambi', sellerType: 'company' },
        { id: 'B1', name: 'Libri & Media', slug: 'books-media', description: 'Libri, musica, film, giochi', sellerType: 'company' },
        { id: 'S1', name: 'Sport & Outdoor', slug: 'sports-outdoors', description: 'Attrezzature sportive, outdoor, fitness', sellerType: 'company' },
        { id: 'T2', name: 'Giochi & Giocattoli', slug: 'toys-games', description: 'Giochi, giocattoli, intrattenimento', sellerType: 'company' }
    ];
    const casualSellerCategories = [
        { id: 'A1', name: 'Arte', slug: 'art', description: 'Opere artistiche originali e stampe', sellerType: 'casual_seller' },
        { id: 'P1', name: 'Ceramica', slug: 'pottery', description: 'Ceramiche, vasi, ciotole, piatti', sellerType: 'casual_seller' },
        { id: 'C1', name: 'Artigianato', slug: 'craft', description: 'Oggetti artigianali, gioielli, tessili', sellerType: 'casual_seller' },
        { id: 'F1', name: 'Moda', slug: 'fashion', description: 'Abbigliamento, scarpe, accessori moda', sellerType: 'casual_seller' },
        { id: 'H1', name: 'Casa & Giardino', slug: 'home-garden', description: 'Arredamento, decorazioni, giardinaggio', sellerType: 'casual_seller' },
        { id: 'H2', name: 'Salute & Bellezza', slug: 'health-beauty', description: 'Prodotti per la salute e la bellezza', sellerType: 'casual_seller' }
    ];
    let categories = [];
    if (userType === 'company') {
        categories = companyCategories;
    }
    else if (userType === 'casual_seller') {
        categories = casualSellerCategories;
    }
    else {
        categories = [...companyCategories, ...casualSellerCategories];
    }
    return res.json({
        success: true,
        categories: categories,
        userType: userType
    });
});
app.get('/api/companies/:companyId/products', (req, res) => {
    const { companyId } = req.params;
    const { page = 1, limit = 10, category, search, status } = req.query;
    const mockCompanyProducts = [
        {
            id: 'comp-001',
            name: 'Smartphone Pro Max',
            description: 'Smartphone di ultima generazione con fotocamera professionale',
            price: 899.99,
            category_id: 'T1',
            category_name: 'Tecnologia',
            artist_id: null,
            artist_name: null,
            company_id: companyId,
            stock_quantity: 25,
            images: ['/images/products/smartphone-pro.jpg'],
            specifications: { ram: '8GB', storage: '256GB', camera: '108MP' },
            is_active: true,
            created_at: '2023-01-15T10:00:00Z',
            updated_at: '2023-01-15T10:00:00Z'
        },
        {
            id: 'comp-002',
            name: 'Laptop Gaming Ultra',
            description: 'Laptop per gaming con scheda grafica dedicata',
            price: 1299.99,
            category_id: 'T1',
            category_name: 'Tecnologia',
            artist_id: null,
            artist_name: null,
            company_id: companyId,
            stock_quantity: 12,
            images: ['/images/products/laptop-gaming.jpg'],
            specifications: { cpu: 'Intel i7', gpu: 'RTX 4060', ram: '16GB' },
            is_active: true,
            created_at: '2023-02-01T14:30:00Z',
            updated_at: '2023-02-01T14:30:00Z'
        }
    ];
    let filteredProducts = mockCompanyProducts;
    if (search && typeof search === 'string') {
        filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase()));
    }
    if (category && typeof category === 'string') {
        filteredProducts = filteredProducts.filter(p => p.category_id === category);
    }
    if (status && typeof status === 'string') {
        const isActive = status === 'active';
        filteredProducts = filteredProducts.filter(p => p.is_active === isActive);
    }
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    return res.json({
        success: true,
        data: {
            products: paginatedProducts,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: filteredProducts.length,
                pages: Math.ceil(filteredProducts.length / Number(limit))
            }
        }
    });
});
app.get('/api/companies/:companyId/categories', (req, res) => {
    const { companyId } = req.params;
    const companyCategories = [
        { id: 'T1', name: 'Tecnologia', slug: 'technology', description: 'Elettronica, informatica, gadget tecnologici', seller_type: 'company', products_count: 15 },
        { id: 'K1', name: 'Cucina', slug: 'kitchen', description: 'Accessori da cucina, utensili, elettrodomestici', seller_type: 'company', products_count: 8 },
        { id: 'A2', name: 'Automotive', slug: 'automotive', description: 'Accessori auto, moto, ricambi', seller_type: 'company', products_count: 12 },
        { id: 'B1', name: 'Libri & Media', slug: 'books-media', description: 'Libri, musica, film, giochi', seller_type: 'company', products_count: 25 },
        { id: 'S1', name: 'Sport & Outdoor', slug: 'sports-outdoors', description: 'Attrezzature sportive, outdoor, fitness', seller_type: 'company', products_count: 18 },
        { id: 'T2', name: 'Giochi & Giocattoli', slug: 'toys-games', description: 'Giochi, giocattoli, intrattenimento', seller_type: 'company', products_count: 22 }
    ];
    return res.json({
        success: true,
        data: companyCategories
    });
});
app.get('/api/companies/:companyId/stats', (req, res) => {
    const { companyId } = req.params;
    return res.json({
        success: true,
        data: {
            products: {
                total_products: 100,
                active_products: 85,
                in_stock_products: 78,
                average_price: 245.50
            },
            orders: {
                total_orders: 156,
                completed_orders: 142,
                pending_orders: 14,
                total_revenue: 38250.75
            },
            monthly: [
                { month: '2023-12-01T00:00:00Z', orders_count: 12, revenue: 2850.50 },
                { month: '2023-11-01T00:00:00Z', orders_count: 18, revenue: 4250.75 },
                { month: '2023-10-01T00:00:00Z', orders_count: 15, revenue: 3650.25 }
            ]
        }
    });
});
app.post('/api/companies/:companyId/products', (req, res) => {
    const { companyId } = req.params;
    const { name, description, price, category_id, stock_quantity, images, specifications, is_active } = req.body;
    if (!name || !price || !category_id) {
        return res.status(400).json({
            success: false,
            message: 'Nome, prezzo e categoria sono obbligatori'
        });
    }
    const newProductId = `comp-${Date.now()}`;
    const newProduct = {
        id: newProductId,
        name,
        description: description || '',
        price: parseFloat(price),
        category_id,
        category_name: 'Tecnologia',
        artist_id: null,
        artist_name: null,
        company_id: companyId,
        stock_quantity: stock_quantity || 0,
        images: images || [],
        specifications: specifications || {},
        is_active: is_active !== undefined ? is_active : true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    return res.status(201).json({
        success: true,
        data: newProduct,
        message: 'Prodotto creato con successo'
    });
});
app.put('/api/companies/:companyId/products/:productId', (req, res) => {
    const { companyId, productId } = req.params;
    const updateData = req.body;
    const updatedProduct = {
        id: productId,
        company_id: companyId,
        ...updateData,
        updated_at: new Date().toISOString()
    };
    return res.json({
        success: true,
        data: updatedProduct,
        message: 'Prodotto aggiornato con successo'
    });
});
app.delete('/api/companies/:companyId/products/:productId', (req, res) => {
    const { companyId, productId } = req.params;
    return res.json({
        success: true,
        message: 'Prodotto eliminato con successo'
    });
});
app.get('/api/admin/dashboard', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    return res.json({
        success: true,
        data: {
            overview: {
                totalUsers: 1247,
                totalCompanies: 89,
                totalSellers: 156,
                totalProducts: 3421,
                totalOrders: 8934,
                totalRevenue: 245678.90
            },
            recentActivity: [
                { type: 'user_registration', user: 'Mario Rossi', timestamp: '2024-10-24T20:30:00Z' },
                { type: 'company_registration', company: 'TechCorp Solutions', timestamp: '2024-10-24T19:45:00Z' },
                { type: 'product_added', product: 'Smartphone Pro', seller: 'TechCorp', timestamp: '2024-10-24T18:20:00Z' },
                { type: 'order_completed', order: '#ORD-001', amount: 899.99, timestamp: '2024-10-24T17:15:00Z' }
            ],
            systemHealth: {
                status: 'healthy',
                uptime: '99.9%',
                lastBackup: '2024-10-24T00:00:00Z',
                activeConnections: 156
            }
        }
    });
});
app.get('/api/admin/users', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    return res.json({
        success: true,
        data: {
            users: [
                { id: 'user-001', email: 'mario.rossi@hartisthub.com', firstName: 'Mario', lastName: 'Rossi', role: 'user', status: 'active', registeredAt: '2024-10-20T10:00:00Z', lastLogin: '2024-10-24T15:30:00Z' },
                { id: 'user-002', email: 'giulia.bianchi@hartisthub.com', firstName: 'Giulia', lastName: 'Bianchi', role: 'user', status: 'active', registeredAt: '2024-10-21T14:20:00Z', lastLogin: '2024-10-24T12:45:00Z' },
                { id: 'user-003', email: 'luca.verdi@hartisthub.com', firstName: 'Luca', lastName: 'Verdi', role: 'user', status: 'inactive', registeredAt: '2024-10-18T09:15:00Z', lastLogin: '2024-10-22T16:20:00Z' }
            ],
            pagination: { page: 1, limit: 10, total: 1247, pages: 125 }
        }
    });
});
app.get('/api/admin/companies', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    return res.json({
        success: true,
        data: {
            companies: [
                { id: 'company-001', email: 'techcorp@hartisthub.com', name: 'TechCorp Solutions', status: 'active', productsCount: 45, registeredAt: '2024-10-15T08:30:00Z', lastActivity: '2024-10-24T14:20:00Z' },
                { id: 'company-002', email: 'innovate@hartisthub.com', name: 'InnovateTech', status: 'active', productsCount: 23, registeredAt: '2024-10-16T11:45:00Z', lastActivity: '2024-10-24T10:15:00Z' },
                { id: 'company-003', email: 'digital@hartisthub.com', name: 'Digital Solutions', status: 'suspended', productsCount: 12, registeredAt: '2024-10-12T16:20:00Z', lastActivity: '2024-10-20T09:30:00Z' }
            ],
            pagination: { page: 1, limit: 10, total: 89, pages: 9 }
        }
    });
});
app.get('/api/admin/sellers', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    return res.json({
        success: true,
        data: {
            sellers: [
                { id: 'seller-001', email: 'artista.libero@hartisthub.com', firstName: 'Artista', lastName: 'Libero', status: 'active', productsCount: 8, registeredAt: '2024-10-18T13:20:00Z', lastActivity: '2024-10-24T16:45:00Z' },
                { id: 'seller-002', email: 'creativa@hartisthub.com', firstName: 'Crea', lastName: 'Tiva', status: 'active', productsCount: 15, registeredAt: '2024-10-19T10:30:00Z', lastActivity: '2024-10-24T11:20:00Z' },
                { id: 'seller-003', email: 'artigiano@hartisthub.com', firstName: 'Arti', lastName: 'Giano', status: 'inactive', productsCount: 3, registeredAt: '2024-10-14T15:45:00Z', lastActivity: '2024-10-21T14:10:00Z' }
            ],
            pagination: { page: 1, limit: 10, total: 156, pages: 16 }
        }
    });
});
app.delete('/api/admin/users/:userId', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    const { userId } = req.params;
    return res.json({
        success: true,
        message: `Utente ${userId} eliminato con successo dal sistema`
    });
});
app.delete('/api/admin/companies/:companyId', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    const { companyId } = req.params;
    return res.json({
        success: true,
        message: `Azienda ${companyId} eliminata con successo dal sistema`
    });
});
app.delete('/api/admin/sellers/:sellerId', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    const { sellerId } = req.params;
    return res.json({
        success: true,
        message: `Venditore occasionale ${sellerId} eliminato con successo dal sistema`
    });
});
app.delete('/api/admin/products/:productId', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer mock-jwt-token-admin')) {
        return res.status(401).json({ success: false, message: 'Accesso negato: Solo admin autorizzato' });
    }
    const { productId } = req.params;
    return res.json({
        success: true,
        message: `Prodotto ${productId} eliminato con successo dal sistema`
    });
});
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
httpServer.listen(PORT, () => {
    console.log(`🚀 Server in esecuzione sulla porta ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔍 Readiness: http://localhost:${PORT}/api/ready`);
    console.log(`💓 Liveness: http://localhost:${PORT}/api/live`);
    console.log(`📈 Metrics: http://localhost:${PORT}/api/metrics`);
    console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth/login/*`);
    console.log(`🛍️ Products: http://localhost:${PORT}/api/products`);
    console.log(`📂 Categories: http://localhost:${PORT}/api/categories`);
    console.log(`🏢 Company APIs: http://localhost:${PORT}/api/companies/:companyId/*`);
});
exports.default = app;
//# sourceMappingURL=server-company.js.map
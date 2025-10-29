import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import authRoutes from './routes/auth.routes';
import infoRoutes from './routes/info.routes';
import userSettingsRoutes from './routes/user-settings.routes';
import companySettingsRoutes from './routes/company-settings.routes';
// import sellerSettingsRoutes from './routes/seller-settings.routes'; // Commented - causes errors
import faqRoutes from './routes/faq.routes';
import helpCenterRoutes from './routes/help-center.routes';
import dashboardRoutes from './routes/dashboard.routes';
import categoriesRoutes from './routes/categories.routes';
import { initDatabase } from './config/init-database';
// import healthRoutes from './routes/health.routes'; // Commented - causes errors
// import paymentRoutes from './routes/payment.routes'; // Commented temporarily
// import { NotificationService } from './services/notification.service'; // Commented - requires nodemailer

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3003;

// Middleware di sicurezza
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuti
  max: 100, // limite di 100 richieste per IP ogni 15 minuti
  message: {
    success: false,
    message: 'Troppe richieste da questo IP, riprova più tardi.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Rate limiting più severo per login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuti
  max: 5, // limite di 5 tentativi di login ogni 15 minuti
  message: {
    success: false,
    message: 'Troppi tentativi di login, riprova più tardi.'
  },
  skipSuccessfulRequests: true,
});

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Public API Routes (no authentication required)
const publicRoutes = express.Router();

// GET /api/public/products
publicRoutes.get('/products', async (req, res) => {
  try {
    // Per ora ritorna dati mock finché il database non è configurato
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
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products'
    });
  }
});

// GET /api/public/categories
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
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories'
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/info', infoRoutes);
app.use('/api/user', userSettingsRoutes);
app.use('/api/company', companySettingsRoutes);
// app.use('/api/seller', sellerSettingsRoutes); // Commented - causes errors
app.use('/api/faq', faqRoutes);
app.use('/api/help-center', helpCenterRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/categories', categoriesRoutes);
// app.use('/api', healthRoutes); // Commented - causes errors
// app.use('/api/payments', paymentRoutes); // Commented temporarily

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint non trovato'
  });
});

// Error handler globale
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Errore server:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Errore interno del server' 
      : err.message
  });
});

// Inizializza il servizio notifiche
// const notificationService = NotificationService.getInstance(httpServer); // Commented - requires nodemailer

httpServer.listen(PORT, async () => {
  console.log(`🚀 Server in esecuzione sulla porta ${PORT}`);
  console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
  
  // Inizializza database PostgreSQL
  await initDatabase();
});

export default app;
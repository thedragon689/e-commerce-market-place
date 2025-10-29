"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = '24h';
class AuthMiddleware {
    constructor(authService) {
        this.authenticate = async (req, res, next) => {
            try {
                const token = this.extractToken(req);
                if (!token) {
                    return res.status(401).json({
                        success: false,
                        message: 'Access token required'
                    });
                }
                const decoded = this.verifyToken(token);
                const user = await this.authService.getUserById(decoded.id);
                if (!user || !user.is_active) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found or inactive'
                    });
                }
                req.user = {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    email_verified: user.email_verified
                };
                next();
            }
            catch (error) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired token'
                });
            }
        };
        this.requireAdmin = (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Admin access required'
                });
            }
            next();
        };
        this.requireVerifiedEmail = (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }
            if (!req.user.email_verified) {
                return res.status(403).json({
                    success: false,
                    message: 'Email verification required'
                });
            }
            next();
        };
        this.optionalAuth = async (req, res, next) => {
            try {
                const token = this.extractToken(req);
                if (token) {
                    const decoded = this.verifyToken(token);
                    const user = await this.authService.getUserById(decoded.id);
                    if (user && user.is_active) {
                        req.user = {
                            id: user.id,
                            email: user.email,
                            role: user.role,
                            email_verified: user.email_verified
                        };
                    }
                }
            }
            catch (error) {
            }
            next();
        };
        this.rateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
            const attempts = new Map();
            return (req, res, next) => {
                const key = req.ip;
                const now = Date.now();
                const windowStart = now - windowMs;
                for (const [ip, data] of attempts.entries()) {
                    if (data.resetTime < windowStart) {
                        attempts.delete(ip);
                    }
                }
                const current = attempts.get(key);
                if (!current) {
                    attempts.set(key, { count: 1, resetTime: now });
                    return next();
                }
                if (current.resetTime < windowStart) {
                    attempts.set(key, { count: 1, resetTime: now });
                    return next();
                }
                if (current.count >= maxAttempts) {
                    return res.status(429).json({
                        success: false,
                        message: 'Too many requests, please try again later',
                        retryAfter: Math.ceil((current.resetTime + windowMs - now) / 1000)
                    });
                }
                current.count++;
                next();
            };
        };
        this.validateInput = (schema) => {
            return (req, res, next) => {
                try {
                    const { error, value } = schema.validate(req.body);
                    if (error) {
                        return res.status(400).json({
                            success: false,
                            message: 'Validation error',
                            errors: error.details.map((detail) => detail.message)
                        });
                    }
                    req.body = value;
                    next();
                }
                catch (error) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid input data'
                    });
                }
            };
        };
        this.sanitizeInput = (req, res, next) => {
            const sanitize = (obj) => {
                if (typeof obj === 'string') {
                    return obj
                        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                        .replace(/<[^>]*>/g, '')
                        .trim();
                }
                if (Array.isArray(obj)) {
                    return obj.map(sanitize);
                }
                if (obj && typeof obj === 'object') {
                    const sanitized = {};
                    for (const key in obj) {
                        sanitized[key] = sanitize(obj[key]);
                    }
                    return sanitized;
                }
                return obj;
            };
            req.body = sanitize(req.body);
            req.query = sanitize(req.query);
            req.params = sanitize(req.params);
            next();
        };
        this.cors = (req, res, next) => {
            const origin = req.headers.origin;
            const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
            if (origin && allowedOrigins.includes(origin)) {
                res.header('Access-Control-Allow-Origin', origin);
            }
            res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
            res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
            res.header('Access-Control-Allow-Credentials', 'true');
            if (req.method === 'OPTIONS') {
                return res.status(200).end();
            }
            next();
        };
        this.securityHeaders = (req, res, next) => {
            res.header('X-Frame-Options', 'DENY');
            res.header('X-Content-Type-Options', 'nosniff');
            res.header('X-XSS-Protection', '1; mode=block');
            if (req.secure) {
                res.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
            }
            res.header('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'");
            res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
            next();
        };
        this.authService = authService;
    }
    generateToken(user) {
        return jsonwebtoken_1.default.sign({
            id: user.id,
            email: user.email,
            role: user.role,
            email_verified: user.email_verified
        }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    }
    verifyToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, JWT_SECRET);
        }
        catch (error) {
            throw new Error('Invalid token');
        }
    }
    extractToken(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        return authHeader.substring(7);
    }
}
exports.AuthMiddleware = AuthMiddleware;
//# sourceMappingURL=auth.middleware.js.map
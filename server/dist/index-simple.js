"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_service_1 = __importDefault(require("./services/database.service"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env['PORT'] || 5000;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env['CLIENT_URL'] || 'http://localhost:3000',
    credentials: true
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, first_name, last_name } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }
        const existingUser = await database_service_1.default.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        const bcrypt = require('bcrypt');
        const passwordHash = await bcrypt.hash(password, 12);
        const userId = require('uuid').v4();
        const verificationToken = require('crypto').randomBytes(32).toString('hex');
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const result = await database_service_1.default.query(`INSERT INTO users (
        id, email, password_hash, password_salt, first_name, last_name,
        role, is_active, email_verified, email_verification_token, email_verification_expires
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`, [
            userId,
            email,
            passwordHash,
            '',
            first_name || null,
            last_name || null,
            'user',
            true,
            false,
            verificationToken,
            verificationExpires
        ]);
        const user = result.rows[0];
        await database_service_1.default.query(`INSERT INTO email_verification_tokens (id, user_id, token, expires_at)
       VALUES ($1, $2, $3, $4)`, [require('uuid').v4(), userId, verificationToken, verificationExpires]);
        console.log(`Email verification token for ${email}: ${verificationToken}`);
        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please check your email for verification.',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    role: user.role,
                    email_verified: user.email_verified
                },
                token: require('crypto').randomBytes(32).toString('hex'),
                verificationToken
            }
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }
        const userResult = await database_service_1.default.query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        const user = userResult.rows[0];
        const bcrypt = require('bcrypt');
        const passwordValid = await bcrypt.compare(password, user.password_hash);
        if (!passwordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        await database_service_1.default.query(`UPDATE users SET 
       failed_login_attempts = 0, 
       last_login = $1,
       locked_until = NULL
       WHERE id = $2`, [new Date(), user.id]);
        await database_service_1.default.query(`INSERT INTO login_attempts (id, email, ip_address, user_agent, success, failure_reason)
       VALUES ($1, $2, $3, $4, $5, $6)`, [require('uuid').v4(), email, req.ip || 'unknown', req.get('User-Agent'), true, null]);
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    role: user.role,
                    email_verified: user.email_verified
                },
                token: require('crypto').randomBytes(32).toString('hex')
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/health`);
});
exports.default = app;
//# sourceMappingURL=index-simple.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CasualSellerAuthService = exports.CompanyAuthService = exports.UserAuthService = exports.initDatabase = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const db = new sqlite3_1.default.Database(':memory:');
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-in-production';
const JWT_EXPIRES_IN = '24h';
const REFRESH_TOKEN_EXPIRES_IN = '7d';
const initDatabase = () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run(`
        CREATE TABLE users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          phone TEXT,
          role TEXT DEFAULT 'user',
          status TEXT DEFAULT 'active',
          email_verified INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
            db.run(`
        CREATE TABLE companies (
          id TEXT PRIMARY KEY,
          company_name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          contact_person TEXT NOT NULL,
          phone TEXT NOT NULL,
          vat_number TEXT,
          business_license TEXT,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          postal_code TEXT NOT NULL,
          country TEXT NOT NULL,
          website TEXT,
          description TEXT,
          status TEXT DEFAULT 'pending',
          subscription_plan TEXT DEFAULT 'basic',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
            db.run(`
        CREATE TABLE casual_sellers (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          postal_code TEXT NOT NULL,
          country TEXT NOT NULL,
          description TEXT,
          monthly_limit INTEGER DEFAULT 40,
          items_sold_this_month INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
            db.run(`
        CREATE TABLE user_sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          user_type TEXT NOT NULL,
          session_token TEXT UNIQUE NOT NULL,
          expires_at DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
            const adminPassword = bcrypt_1.default.hashSync('Admin2024!', 12);
            const userPassword = bcrypt_1.default.hashSync('Mario2024!', 12);
            const companyPassword = bcrypt_1.default.hashSync('TechCorp2024!', 12);
            const casualSellerPassword = bcrypt_1.default.hashSync('Artista2044!', 12);
            db.run(`
        INSERT INTO users (id, email, password_hash, first_name, last_name, role, status, email_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [(0, uuid_1.v4)(), 'admin@hartisthub.com', adminPassword, 'Administrator', 'HartistHub', 'admin', 'active', 1]);
            db.run(`
        INSERT INTO users (id, email, password_hash, first_name, last_name, role, status, email_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [(0, uuid_1.v4)(), 'mario.rossi@hartisthub.com', userPassword, 'Mario', 'Rossi', 'user', 'active', 1]);
            db.run(`
        INSERT INTO companies (id, company_name, email, password_hash, contact_person, phone, address, city, postal_code, country, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [(0, uuid_1.v4)(), 'TechCorp Solutions', 'techcorp@hartisthub.com', companyPassword, 'TechCorp Solutions', '+39 123 456 7890', 'Via Roma 123', 'Milano', '20100', 'Italia', 'approved']);
            db.run(`
        INSERT INTO casual_sellers (id, email, password_hash, first_name, last_name, phone, address, city, postal_code, country, description, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [(0, uuid_1.v4)(), 'artista.libero@hartisthub.com', casualSellerPassword, 'Artista', 'Libero', '+39 098 765 4321', 'Via Firenze 456', 'Firenze', '50100', 'Italia', 'Artista specializzata in ceramiche artistiche', 'active']);
            console.log('✅ Database SQLite inizializzato con dati di test');
            resolve();
        });
    });
};
exports.initDatabase = initDatabase;
class UserAuthService {
    static async loginUser(email, password) {
        return new Promise((resolve) => {
            db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (!row) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const isValidPassword = await bcrypt_1.default.compare(password, row.password_hash);
                if (!isValidPassword) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const tokenPayload = {
                    userId: row.id,
                    email: row.email,
                    role: row.role,
                    userType: 'user'
                };
                const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), row.id, 'user', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                resolve({
                    success: true,
                    message: 'Login effettuato con successo',
                    data: {
                        user: {
                            id: row.id,
                            email: row.email,
                            first_name: row.first_name,
                            last_name: row.last_name,
                            phone: row.phone,
                            role: row.role,
                            status: row.status,
                            email_verified: Boolean(row.email_verified),
                            created_at: row.created_at,
                            updated_at: row.updated_at
                        },
                        token,
                        refreshToken
                    }
                });
            });
        });
    }
    static async registerUser(userData) {
        return new Promise(async (resolve) => {
            db.get('SELECT id FROM users WHERE email = ?', [userData.email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (row) {
                    resolve({
                        success: false,
                        message: 'Email già registrata'
                    });
                    return;
                }
                const passwordHash = await bcrypt_1.default.hash(userData.password, 12);
                const userId = (0, uuid_1.v4)();
                db.run(`
          INSERT INTO users (id, email, password_hash, first_name, last_name, phone)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [userId, userData.email, passwordHash, userData.first_name, userData.last_name, userData.phone], async function (err) {
                    if (err) {
                        resolve({
                            success: false,
                            message: 'Errore durante la registrazione'
                        });
                        return;
                    }
                    const tokenPayload = {
                        userId: userId,
                        email: userData.email,
                        role: 'user',
                        userType: 'user'
                    };
                    const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                    const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                    db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), userId, 'user', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                    resolve({
                        success: true,
                        message: 'Registrazione completata con successo',
                        data: {
                            user: {
                                id: userId,
                                email: userData.email,
                                first_name: userData.first_name,
                                last_name: userData.last_name,
                                phone: userData.phone,
                                role: 'user',
                                status: 'active',
                                email_verified: false,
                                created_at: new Date(),
                                updated_at: new Date()
                            },
                            token,
                            refreshToken
                        }
                    });
                });
            });
        });
    }
}
exports.UserAuthService = UserAuthService;
class CompanyAuthService {
    static async loginCompany(email, password) {
        return new Promise((resolve) => {
            db.get('SELECT * FROM companies WHERE email = ?', [email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (!row) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const isValidPassword = await bcrypt_1.default.compare(password, row.password_hash);
                if (!isValidPassword) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const tokenPayload = {
                    companyId: row.id,
                    email: row.email,
                    userType: 'company'
                };
                const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), row.id, 'company', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                resolve({
                    success: true,
                    message: 'Login effettuato con successo',
                    data: {
                        company: {
                            id: row.id,
                            company_name: row.company_name,
                            email: row.email,
                            contact_person: row.contact_person,
                            phone: row.phone,
                            vat_number: row.vat_number,
                            business_license: row.business_license,
                            address: row.address,
                            city: row.city,
                            postal_code: row.postal_code,
                            country: row.country,
                            website: row.website,
                            description: row.description,
                            status: row.status,
                            subscription_plan: row.subscription_plan,
                            created_at: row.created_at,
                            updated_at: row.updated_at
                        },
                        token,
                        refreshToken
                    }
                });
            });
        });
    }
    static async registerCompany(companyData) {
        return new Promise(async (resolve) => {
            db.get('SELECT id FROM companies WHERE email = ?', [companyData.email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (row) {
                    resolve({
                        success: false,
                        message: 'Email già registrata'
                    });
                    return;
                }
                const passwordHash = await bcrypt_1.default.hash(companyData.password, 12);
                const companyId = (0, uuid_1.v4)();
                db.run(`
          INSERT INTO companies (
            id, company_name, email, password_hash, contact_person, phone, 
            vat_number, business_license, address, city, postal_code, 
            country, website, description, status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
                    companyId, companyData.company_name, companyData.email, passwordHash,
                    companyData.contact_person, companyData.phone, companyData.vat_number,
                    companyData.business_license, companyData.address, companyData.city,
                    companyData.postal_code, companyData.country, companyData.website,
                    companyData.description, 'pending'
                ], async function (err) {
                    if (err) {
                        resolve({
                            success: false,
                            message: 'Errore durante la registrazione azienda'
                        });
                        return;
                    }
                    const tokenPayload = {
                        companyId: companyId,
                        email: companyData.email,
                        userType: 'company'
                    };
                    const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                    const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                    db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), companyId, 'company', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                    resolve({
                        success: true,
                        message: 'Registrazione azienda completata. In attesa di approvazione.',
                        data: {
                            company: {
                                id: companyId,
                                company_name: companyData.company_name,
                                email: companyData.email,
                                contact_person: companyData.contact_person,
                                phone: companyData.phone,
                                vat_number: companyData.vat_number,
                                business_license: companyData.business_license,
                                address: companyData.address,
                                city: companyData.city,
                                postal_code: companyData.postal_code,
                                country: companyData.country,
                                website: companyData.website,
                                description: companyData.description,
                                status: 'pending',
                                subscription_plan: 'basic',
                                created_at: new Date(),
                                updated_at: new Date()
                            },
                            token,
                            refreshToken
                        }
                    });
                });
            });
        });
    }
}
exports.CompanyAuthService = CompanyAuthService;
class CasualSellerAuthService {
    static async loginCasualSeller(email, password) {
        return new Promise((resolve) => {
            db.get('SELECT * FROM casual_sellers WHERE email = ?', [email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (!row) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const isValidPassword = await bcrypt_1.default.compare(password, row.password_hash);
                if (!isValidPassword) {
                    resolve({
                        success: false,
                        message: 'Credenziali non valide'
                    });
                    return;
                }
                const tokenPayload = {
                    casualSellerId: row.id,
                    email: row.email,
                    userType: 'casual_seller'
                };
                const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), row.id, 'casual_seller', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                resolve({
                    success: true,
                    message: 'Login effettuato con successo',
                    data: {
                        casualSeller: {
                            id: row.id,
                            email: row.email,
                            first_name: row.first_name,
                            last_name: row.last_name,
                            phone: row.phone,
                            address: row.address,
                            city: row.city,
                            postal_code: row.postal_code,
                            country: row.country,
                            description: row.description,
                            monthly_limit: row.monthly_limit,
                            items_sold_this_month: row.items_sold_this_month,
                            status: row.status,
                            created_at: row.created_at,
                            updated_at: row.updated_at
                        },
                        token,
                        refreshToken
                    }
                });
            });
        });
    }
    static async registerCasualSeller(sellerData) {
        return new Promise(async (resolve) => {
            db.get('SELECT id FROM casual_sellers WHERE email = ?', [sellerData.email], async (err, row) => {
                if (err) {
                    resolve({
                        success: false,
                        message: 'Errore database'
                    });
                    return;
                }
                if (row) {
                    resolve({
                        success: false,
                        message: 'Email già registrata'
                    });
                    return;
                }
                const passwordHash = await bcrypt_1.default.hash(sellerData.password, 12);
                const sellerId = (0, uuid_1.v4)();
                db.run(`
          INSERT INTO casual_sellers (
            id, email, password_hash, first_name, last_name, phone, 
            address, city, postal_code, country, description, status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
                    sellerId, sellerData.email, passwordHash, sellerData.first_name,
                    sellerData.last_name, sellerData.phone, sellerData.address,
                    sellerData.city, sellerData.postal_code, sellerData.country,
                    sellerData.description, 'active'
                ], async function (err) {
                    if (err) {
                        resolve({
                            success: false,
                            message: 'Errore durante la registrazione venditore occasionale'
                        });
                        return;
                    }
                    const tokenPayload = {
                        casualSellerId: sellerId,
                        email: sellerData.email,
                        userType: 'casual_seller'
                    };
                    const token = jsonwebtoken_1.default.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                    const refreshToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
                    db.run(`
            INSERT INTO user_sessions (id, user_id, user_type, session_token, expires_at)
            VALUES (?, ?, ?, ?, ?)
          `, [(0, uuid_1.v4)(), sellerId, 'casual_seller', refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                    resolve({
                        success: true,
                        message: 'Registrazione venditore occasionale completata con successo',
                        data: {
                            casualSeller: {
                                id: sellerId,
                                email: sellerData.email,
                                first_name: sellerData.first_name,
                                last_name: sellerData.last_name,
                                phone: sellerData.phone,
                                address: sellerData.address,
                                city: sellerData.city,
                                postal_code: sellerData.postal_code,
                                country: sellerData.country,
                                description: sellerData.description,
                                monthly_limit: 40,
                                items_sold_this_month: 0,
                                status: 'active',
                                created_at: new Date(),
                                updated_at: new Date()
                            },
                            token,
                            refreshToken
                        }
                    });
                });
            });
        });
    }
}
exports.CasualSellerAuthService = CasualSellerAuthService;
exports.default = {
    UserAuthService,
    CompanyAuthService,
    CasualSellerAuthService,
    initDatabase: exports.initDatabase,
    db
};
//# sourceMappingURL=auth.service.sqlite.js.map
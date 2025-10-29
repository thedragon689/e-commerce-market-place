"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateUser = exports.ADMIN_DATABASE = exports.verifyPassword = exports.hashPassword = void 0;
const crypto_1 = __importDefault(require("crypto"));
const hashPassword = (password) => {
    return crypto_1.default.createHash('sha256').update(password).digest('hex');
};
exports.hashPassword = hashPassword;
const verifyPassword = (password, hashedPassword) => {
    return (0, exports.hashPassword)(password) === hashedPassword;
};
exports.verifyPassword = verifyPassword;
exports.ADMIN_DATABASE = {
    users: [
        {
            id: 'admin-001',
            email: 'luca.faggi73@gmail.com',
            password: (0, exports.hashPassword)('19Luca73!'),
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
            lastLogin: null
        },
        {
            id: 'user-001',
            email: 'mario.rossi@hartisthub.com',
            password: (0, exports.hashPassword)('Mario2024!'),
            firstName: 'Mario',
            lastName: 'Rossi',
            role: 'user',
            userType: 'user',
            createdAt: new Date().toISOString(),
            lastLogin: null
        },
        {
            id: 'company-001',
            email: 'techcorp@hartisthub.com',
            password: (0, exports.hashPassword)('TechCorp2024!'),
            firstName: 'TechCorp',
            lastName: 'Solutions',
            role: 'company',
            userType: 'company',
            createdAt: new Date().toISOString(),
            lastLogin: null
        },
        {
            id: 'seller-001',
            email: 'artista.libero@hartisthub.com',
            password: (0, exports.hashPassword)('Artista2024!'),
            firstName: 'Artista',
            lastName: 'Libero',
            role: 'casual_seller',
            userType: 'casual_seller',
            createdAt: new Date().toISOString(),
            lastLogin: null
        }
    ]
};
const authenticateUser = (email, password) => {
    const user = exports.ADMIN_DATABASE.users.find(u => u.email === email);
    if (!user) {
        return null;
    }
    if (!(0, exports.verifyPassword)(password, user.password)) {
        return null;
    }
    user.lastLogin = new Date().toISOString();
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
};
exports.authenticateUser = authenticateUser;
//# sourceMappingURL=auth.service.js.map
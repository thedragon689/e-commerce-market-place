"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class DatabaseService {
    constructor() {
        this.pool = new pg_1.Pool({
            host: process.env['DB_HOST'] || 'localhost',
            port: parseInt(process.env['DB_PORT'] || '5432'),
            database: process.env['DB_NAME'] || 'artistic_ecommerce',
            user: process.env['DB_USER'] || 'lucafaggi',
            password: process.env['DB_PASSWORD'] || '',
            max: 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });
        this.testConnection();
    }
    static getInstance() {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }
    async testConnection() {
        try {
            const client = await this.pool.connect();
            console.log('✅ PostgreSQL database connected successfully');
            client.release();
        }
        catch (error) {
            console.error('❌ Failed to connect to PostgreSQL database:', error);
            throw error;
        }
    }
    async query(text, params) {
        const start = Date.now();
        try {
            const result = await this.pool.query(text, params);
            const duration = Date.now() - start;
            console.log('SQL Query:', text.substring(0, 100) + (text.length > 100 ? '...' : ''));
            console.log('Duration:', duration + 'ms');
            if (params) {
                console.log('Params:', params);
            }
            return result;
        }
        catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
    }
    async getClient() {
        return await this.pool.connect();
    }
    async transaction(callback) {
        const client = await this.getClient();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async close() {
        await this.pool.end();
    }
}
exports.DatabaseService = DatabaseService;
exports.default = DatabaseService.getInstance();
//# sourceMappingURL=database.service.js.map
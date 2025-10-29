"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.query = exports.initializeDatabase = void 0;
const pg_1 = require("pg");
let pool = null;
const initializeDatabase = async () => {
    if (!pool) {
        pool = new pg_1.Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: process.env.DB_NAME || 'artisthub',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            max: 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });
        pool.on('error', (err) => {
            console.error('❌ Database error:', err);
            pool = null;
        });
        try {
            await pool.query('SELECT NOW()');
            console.log('✅ Connesso a PostgreSQL');
        }
        catch (error) {
            console.log('⚠️  PostgreSQL non disponibile, usando mock data');
            console.log('💡 Per avviare PostgreSQL:');
            console.log('   - brew install postgresql@14 && brew services start postgresql@14');
            console.log('   - oppure: docker-compose up -d');
            pool = null;
        }
    }
    return pool;
};
exports.initializeDatabase = initializeDatabase;
exports.default = exports.initializeDatabase;
const query = async (text, params) => {
    try {
        if (!pool) {
            await (0, exports.initializeDatabase)();
        }
        if (pool) {
            return await pool.query(text, params);
        }
        console.log('⚠️  Database non disponibile, ritorno dati mock');
        return { rows: [], rowCount: 0 };
    }
    catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};
exports.query = query;
//# sourceMappingURL=database.js.map
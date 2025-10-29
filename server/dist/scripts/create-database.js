"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
async function createDatabase() {
    try {
        console.log('🔄 Creazione database PostgreSQL...');
        const pool = new pg_1.Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: 'postgres',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
        });
        try {
            await pool.query('CREATE DATABASE artisthub');
            console.log('✅ Database artisthub creato!');
        }
        catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️  Database artisthub già esiste');
            }
            else {
                throw error;
            }
        }
        await pool.end();
        const artisthubPool = new pg_1.Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: 'artisthub',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
        });
        console.log('📝 Applicazione schema...');
        const schemaPath = path_1.default.join(__dirname, '../../../database/schema_postgresql_complete.sql');
        const schema = fs_1.default.readFileSync(schemaPath, 'utf-8');
        await artisthubPool.query(schema);
        console.log('✅ Schema PostgreSQL applicato con successo!');
        console.log('📊 Database artisthub pronto per l\'uso!');
        await artisthubPool.end();
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Errore:', error.message);
        console.log('🔄 Tentativo inizializzazione schema minimale...');
        const pool = new pg_1.Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: 'artisthub',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
        });
        try {
            const essentialTables = `
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(50) PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          first_name VARCHAR(100),
          last_name VARCHAR(100),
          phone VARCHAR(20),
          address TEXT,
          city VARCHAR(100),
          country VARCHAR(100),
          postal_code VARCHAR(20),
          role VARCHAR(20) DEFAULT 'user',
          status VARCHAR(20) DEFAULT 'active',
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS companies (
          id VARCHAR(50) PRIMARY KEY,
          company_name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          contact_person VARCHAR(100),
          phone VARCHAR(20),
          address TEXT,
          city VARCHAR(100),
          country VARCHAR(100),
          postal_code VARCHAR(20),
          website VARCHAR(255),
          description TEXT,
          status VARCHAR(20) DEFAULT 'approved',
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS casual_sellers (
          id VARCHAR(50) PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          first_name VARCHAR(100),
          last_name VARCHAR(100),
          phone VARCHAR(20),
          address TEXT,
          city VARCHAR(100),
          country VARCHAR(100),
          postal_code VARCHAR(20),
          description TEXT,
          monthly_limit INTEGER DEFAULT 40,
          items_sold_this_month INTEGER DEFAULT 0,
          status VARCHAR(20) DEFAULT 'active',
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS faqs (
          id SERIAL PRIMARY KEY,
          question TEXT NOT NULL,
          answer TEXT NOT NULL,
          category VARCHAR(50),
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `;
            await pool.query(essentialTables);
            console.log('✅ Schema minimale applicato!');
        }
        catch (schemaError) {
            console.error('❌ Errore creazione tabelle:', schemaError.message);
        }
        finally {
            await pool.end();
        }
        process.exit(1);
    }
}
createDatabase();
//# sourceMappingURL=create-database.js.map
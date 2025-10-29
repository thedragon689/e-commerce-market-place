import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

async function createDatabase() {
  try {
    console.log('🔄 Creazione database PostgreSQL...');

    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: 'postgres', // Connetti a database postgres per creare artisthub
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    });

    // Crea database se non esiste
    try {
      await pool.query('CREATE DATABASE artisthub');
      console.log('✅ Database artisthub creato!');
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  Database artisthub già esiste');
      } else {
        throw error;
      }
    }

    await pool.end();

    // Connetti al database artisthub
    const artisthubPool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: 'artisthub',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    });

    console.log('📝 Applicazione schema...');

    // Leggi schema SQL
    const schemaPath = path.join(__dirname, '../../../database/schema_postgresql_complete.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');

    // Esegui schema
    await artisthubPool.query(schema);

    console.log('✅ Schema PostgreSQL applicato con successo!');
    console.log('📊 Database artisthub pronto per l\'uso!');

    await artisthubPool.end();
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Errore:', error.message);
    
    // Se fallisce, prova a inizializzare solo le tabelle essenziali
    console.log('🔄 Tentativo inizializzazione schema minimale...');
    
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: 'artisthub',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    });

    try {
      // Crea solo tabelle essenziali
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
    } catch (schemaError: any) {
      console.error('❌ Errore creazione tabelle:', schemaError.message);
    } finally {
      await pool.end();
    }

    process.exit(1);
  }
}

createDatabase();

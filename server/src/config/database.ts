import { Pool } from 'pg';

// Configurazione PostgreSQL con fallback
let pool: Pool | null = null;

export const initializeDatabase = async (): Promise<Pool> => {
  if (!pool) {
    pool = new Pool({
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
      pool = null; // Reset pool on error
    });

    // Test connessione
    try {
      await pool.query('SELECT NOW()');
      console.log('✅ Connesso a PostgreSQL');
    } catch (error: any) {
      console.log('⚠️  PostgreSQL non disponibile, usando mock data');
      console.log('💡 Per avviare PostgreSQL:');
      console.log('   - brew install postgresql@14 && brew services start postgresql@14');
      console.log('   - oppure: docker-compose up -d');
      pool = null;
    }
  }

  return pool as Pool;
};

export default initializeDatabase;

// Helper per query con fallback
export const query = async (text: string, params?: any[]) => {
  try {
    if (!pool) {
      await initializeDatabase();
    }
    
    if (pool) {
      return await pool.query(text, params);
    }
    
    // Fallback: ritorna dati mock
    console.log('⚠️  Database non disponibile, ritorno dati mock');
    return { rows: [], rowCount: 0 };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

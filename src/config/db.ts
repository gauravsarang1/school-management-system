import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Database connection pool configuration
 */
const connectionString = process.env.DATABASE_URL || process.env.MYSQL_URL;

const pool = connectionString 
  ? mysql.createPool(connectionString)
  : mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'school_management',
      port: Number(process.env.DB_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

let isConnected = false;

// Test connection
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully.');
    
    // Log connection info (redacted)
    const host = connectionString ? 'Remote (URL)' : process.env.DB_HOST;
    console.log(`📍 Connected to: ${host}`);

    connection.release();
    isConnected = true;
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('❌ Database connection failed:', message);
    
    if (message.includes('EAI_AGAIN') || message.includes('ENOTFOUND')) {
      console.warn('💡 HINT: You are likely using an internal hostname (e.g., .internal) that is not accessible from outside Railway. Please use the public host/URL from the Railway Dashboard.');
    }
    
    isConnected = false;
    return false;
  }
};

export const getDbStatus = () => isConnected;

/**
 * Initializes the database by creating necessary tables
 */
export const initializeDatabase = async () => {
  if (!isConnected) return;
  
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(255) NOT NULL,
        latitude FLOAT NOT NULL,
        longitude FLOAT NOT NULL
      )
    `;
    await pool.execute(createTableQuery);
    console.log('📋 Database schema initialized (Table: schools).');
  } catch (error) {
    console.error('❌ Database initialization failed:', error instanceof Error ? error.message : String(error));
  }
};

export default pool;

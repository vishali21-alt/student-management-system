const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

if (String(process.env.DB_SSL).toLowerCase() === 'true') {
  const rejectUnauthorized =
    String(process.env.DB_SSL_REJECT_UNAUTHORIZED).toLowerCase() !== 'false';
  dbConfig.ssl = { rejectUnauthorized };
  if (process.env.DB_SSL_CA) {
    dbConfig.ssl.ca = process.env.DB_SSL_CA.replace(/\\n/g, '\n');
  }
}

const pool = mysql.createPool(dbConfig);

async function testConnection() {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('MySQL connection verified successfully.');
    return true;
  } catch (error) {
    console.error('MySQL connection failed:', error.message);
    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = { pool, testConnection };

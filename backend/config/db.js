// ★ Import MySQL promise wrapper and environment config
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// ★ Create a reusable MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ★ Export pool for database queries across controllers/services
export default pool;
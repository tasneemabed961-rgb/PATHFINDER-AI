// ==========================================
// 1. DEPENDENCIES & CONFIGURATION
// ==========================================
// ★ Import core frameworks, database pool, and route modules
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';

// ★ Load environment variables from .env file
dotenv.config();

// ==========================================
// 2. EXPRESS APP INITIALIZATION
// ==========================================
// ★ Initialize Express application and server port
const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// 3. GLOBAL MIDDLEWARES
// ==========================================
// ★ Enable Cross-Origin Resource Sharing for React frontend
app.use(cors());
// ★ Parse incoming JSON payloads (10mb limit supports base64 profile images)
app.use(express.json({ limit: '10mb' }));

// ==========================================
// 4. API ROUTES
// ==========================================
// ★ Mount authentication and profile routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);

// ★ Health check and MySQL connection verification endpoint
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.status(200).json({
      status: 'OK',
      message: 'PATHFINDER AI Backend & MySQL are running!',
      dbTest: rows[0].result
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// ==========================================
// 5. START SERVER
// ==========================================
// ★ Start listening for HTTP requests on the configured port
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
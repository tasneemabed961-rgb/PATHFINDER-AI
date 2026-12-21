import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import notificationRoutes, { ensureNotificationTables } from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import careerSyncRoutes, { ensureCareerSyncTables } from './routes/careerSyncRoutes.js';
import aiEngineRoutes, { ensureAiEngineTables } from './routes/aiEngineRoutes.js';
import employerRoutes from './routes/employerRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(path.resolve('uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiEngineRoutes);
app.use('/api/employer', employerRoutes);
app.use('/api', careerSyncRoutes);

app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.status(200).json({
      status: 'OK',
      message: 'PATHFINDER AI Backend & MySQL are running!',
      dbTest: rows[0].result,
      aiConfigured: Boolean(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY)
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Database connection failed',
      error: error.message
    });
  }
});

Promise.all([ensureNotificationTables(), ensureCareerSyncTables(), ensureAiEngineTables()])
  .then(() =>
    console.log('All MySQL tables (Notifications, Catalog, Jobs, Portfolio, AI Audit) verified')
  )
  .catch((err) => console.error('Table init warning:', err.message));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
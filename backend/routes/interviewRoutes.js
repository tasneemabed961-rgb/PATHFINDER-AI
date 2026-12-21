// ==========================================
// 1. DEPENDENCIES
// ==========================================
import express from 'express';
import { getInterviewProgress, submitInterviewAnswer } from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// ==========================================
// 2. ROUTES
// ==========================================
router.get('/', protect, getInterviewProgress);
router.post('/submit', protect, submitInterviewAnswer);

export default router;
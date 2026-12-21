import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getAssessmentProgress,
  submitAssessmentResult
} from '../controllers/assessmentController.js';

const router = express.Router();

router.get('/', protect, getAssessmentProgress);
router.post('/submit', protect, submitAssessmentResult);

export default router;
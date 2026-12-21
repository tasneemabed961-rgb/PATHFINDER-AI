import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getDashboardSummary,
  completeDailyMission,
  trackActiveTime,
  addSimulatedSkill
} from '../controllers/dashboardController.js';

const router = express.Router();

// ★ Protected AI Command Center routes
router.get('/', protect, getDashboardSummary);
router.post('/mission', protect, completeDailyMission);
router.post('/track-time', protect, trackActiveTime);
router.post('/simulate-skill', protect, addSimulatedSkill);

export default router;
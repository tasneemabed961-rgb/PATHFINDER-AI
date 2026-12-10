import express from 'express';
import { getRoadmapProgress, saveRoadmapProgress } from '../controllers/roadmapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getRoadmapProgress);
router.post('/', protect, saveRoadmapProgress);

export default router;
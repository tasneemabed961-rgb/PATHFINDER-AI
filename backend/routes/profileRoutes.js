// ★ Import Express Router, auth guard, and profile controllers
import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getProfile, updateProfile } from '../controllers/profileController.js';

const router = express.Router();

// ★ Protected profile endpoints (require valid JWT token)
router.get('/', protect, getProfile);
router.put('/', protect, updateProfile);

export default router;
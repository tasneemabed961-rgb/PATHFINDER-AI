// ★ Import Express Router and auth controllers
import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';

const router = express.Router();

// ★ Public authentication endpoints
router.post('/register', registerUser);
router.post('/signup', registerUser);
router.post('/login', loginUser);

export default router;
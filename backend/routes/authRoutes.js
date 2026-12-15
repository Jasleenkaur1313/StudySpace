import { Router } from 'express';
import { register, login, logout, me } from '../controllers/authController.js';
import protect from '../middleware/protect.js';
import safe from '../utils/safe.js';

const router = Router();
router.post('/register', safe(register));
router.post('/login', safe(login));
router.post('/logout', logout);
router.get('/me', protect, safe(me)); // protected by JWT

export default router;

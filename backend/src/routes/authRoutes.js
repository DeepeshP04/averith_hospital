import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { login, registerPatient, me } from '../controllers/authController.js';

const router = Router();
router.post('/login', login);
router.post('/register', registerPatient);
router.get('/me', authenticate, me);

export default router;

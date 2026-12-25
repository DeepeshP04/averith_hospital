import { Router } from 'express';
import { chatWithAgent } from '../controllers/agentController.js';

const router = Router();
router.post('/chat', chatWithAgent);

export default router;

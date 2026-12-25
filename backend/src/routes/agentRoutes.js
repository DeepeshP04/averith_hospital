import { Router } from 'express';
import { chatWithAgent } from '../controllers/agentController.js';

const router = Router();
const requests = new Map();

function agentRateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  for (const [storedKey, timestamps] of requests.entries()) {
    const active = timestamps.filter((timestamp) => now - timestamp < windowMs);
    if (active.length) requests.set(storedKey, active);
    else requests.delete(storedKey);
  }
  const recent = (requests.get(key) || []).filter((timestamp) => now - timestamp < windowMs);
  if (recent.length >= 30) {
    return res.status(429).json({ success: false, message: 'Too many assistant requests. Please wait and try again.' });
  }
  recent.push(now);
  requests.set(key, recent);
  return next();
}

router.post('/chat', agentRateLimit, chatWithAgent);

export default router;

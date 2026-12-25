import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createAppointment,
  getAvailableSlots,
  listAppointments,
  getAppointment,
  lookupAppointment,
  updateAppointment,
  dashboardStats
} from '../controllers/appointmentController.js';

const router = Router();

router.get('/slots', getAvailableSlots);
router.post('/', createAppointment);
router.get('/lookup/:reference', lookupAppointment);
router.get('/stats', authenticate, authorize('admin','doctor'), dashboardStats);
router.get('/', authenticate, authorize('admin','doctor'), listAppointments);
router.get('/:id', getAppointment);
router.patch('/:id', authenticate, authorize('admin','doctor','patient'), updateAppointment);

export default router;

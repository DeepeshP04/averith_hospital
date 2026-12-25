import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { listDoctors, getDoctor, createDoctor, updateDoctor, setAvailability, blockSlot } from '../controllers/doctorController.js';

const router = Router();
router.get('/', listDoctors);
router.get('/:id', getDoctor);
router.post('/', authenticate, authorize('admin'), createDoctor);
router.patch('/:id', authenticate, authorize('admin','doctor'), updateDoctor);
router.post('/:id/availability', authenticate, authorize('admin','doctor'), setAvailability);
router.post('/:id/blocked-slots', authenticate, authorize('admin','doctor'), blockSlot);

export default router;

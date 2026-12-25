import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { listPatients, getPatient, updatePatient } from '../controllers/patientController.js';

const router = Router();
router.get('/', authenticate, authorize('admin','doctor'), listPatients);
router.get('/:id', authenticate, authorize('admin','doctor'), getPatient);
router.patch('/:id', authenticate, authorize('admin'), updatePatient);

export default router;

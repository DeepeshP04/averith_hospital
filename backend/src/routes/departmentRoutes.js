import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { listDepartments, createDepartment, updateDepartment } from '../controllers/departmentController.js';

const router = Router();
router.get('/', listDepartments);
router.post('/', authenticate, authorize('admin'), createDepartment);
router.patch('/:id', authenticate, authorize('admin'), updateDepartment);

export default router;

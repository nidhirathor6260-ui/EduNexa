import { Router } from 'express';
import { getAdminStats } from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('Admin'));

router.get('/stats', getAdminStats);

export default router;

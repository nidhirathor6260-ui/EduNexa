import { Router } from 'express';
import {
  getAdminStats,
  getAdminAnalytics,
  exportAdminReport,
} from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('Admin'));

router.get('/stats', getAdminStats);
router.get('/analytics', getAdminAnalytics);
router.get('/reports/:type', exportAdminReport);

export default router;

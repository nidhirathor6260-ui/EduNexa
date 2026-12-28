import { Router } from 'express';
import { body } from 'express-validator';
import {
  createNotice,
  getNotices,
  updateNotice,
  deleteNotice,
} from '../controllers/noticeController.js';
import { NOTICE_TARGET_ROLES, NOTICE_STATUSES } from '../models/Notice.js';
import { DEPARTMENTS } from '../constants/academic.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getNotices)
  .post(
    authorizeRoles('Admin'),
    [
      body('title').trim().notEmpty().withMessage('Title is required.'),
      body('description').trim().notEmpty().withMessage('Description is required.'),
      body('targetRole')
        .optional()
        .isIn(NOTICE_TARGET_ROLES)
        .withMessage('Invalid target role.'),
      body('targetDepartment')
        .optional()
        .isIn(['All', ...DEPARTMENTS])
        .withMessage('Invalid target department.'),
      body('status')
        .optional()
        .isIn(NOTICE_STATUSES)
        .withMessage('Invalid notice status.'),
    ],
    handleValidationErrors,
    createNotice
  );

router
  .route('/:id')
  .put(authorizeRoles('Admin'), updateNotice)
  .delete(authorizeRoles('Admin'), deleteNotice);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import {
  markAttendance,
  getAttendance,
  getStudentAttendance,
  getCourseAttendance,
  updateAttendance,
} from '../controllers/attendanceController.js';
import { ATTENDANCE_STATUSES } from '../models/Attendance.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getAttendance)
  .post(
    authorizeRoles('Admin', 'Teacher'),
    [
      body('courseId').notEmpty().withMessage('Course ID is required.'),
      body('date').isISO8601().withMessage('Valid attendance date is required.'),
      body('records')
        .isArray({ min: 1 })
        .withMessage('At least one student attendance record is required.'),
      body('records.*.studentId')
        .isMongoId()
        .withMessage('Valid student ID is required.'),
      body('records.*.status')
        .isIn(ATTENDANCE_STATUSES)
        .withMessage('Status must be Present, Absent, or Late.'),
    ],
    handleValidationErrors,
    markAttendance
  );

router.get('/student/:studentId', getStudentAttendance);

router.get(
  '/course/:courseId',
  authorizeRoles('Admin', 'Teacher'),
  getCourseAttendance
);

router.put(
  '/:id',
  authorizeRoles('Admin', 'Teacher'),
  [
    body('status')
      .optional()
      .isIn(ATTENDANCE_STATUSES)
      .withMessage('Status must be Present, Absent, or Late.'),
    body('remarks')
      .optional()
      .isLength({ max: 200 })
      .withMessage('Remarks cannot exceed 200 characters.'),
  ],
  handleValidationErrors,
  updateAttendance
);

export default router;

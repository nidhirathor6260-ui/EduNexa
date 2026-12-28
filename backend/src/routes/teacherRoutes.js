import { Router } from 'express';
import { body } from 'express-validator';
import {
  createTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
} from '../controllers/teacherController.js';
import { DEPARTMENTS, EMPLOYMENT_STATUSES } from '../constants/academic.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

const teacherValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[0-9+\-\s()]{10,15}$/)
    .withMessage('Please provide a valid phone number (10-15 digits).'),
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required.')
    .isLength({ min: 3, max: 30 })
    .withMessage('Employee ID must be between 3 and 30 characters.'),
  body('department')
    .notEmpty()
    .withMessage('Department is required.')
    .isIn(DEPARTMENTS)
    .withMessage('Please select a valid ABES department.'),
  body('qualification')
    .trim()
    .notEmpty()
    .withMessage('Qualification is required.')
    .isLength({ max: 120 })
    .withMessage('Qualification cannot exceed 120 characters.'),
  body('experience')
    .notEmpty()
    .withMessage('Experience is required.')
    .isFloat({ min: 0, max: 60 })
    .withMessage('Experience must be between 0 and 60 years.'),
  body('joiningDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Please provide a valid joining date.'),
  body('employmentStatus')
    .optional()
    .isIn(EMPLOYMENT_STATUSES)
    .withMessage('Invalid employment status.'),
];

router.use(protect, authorizeRoles('Admin'));

router
  .route('/')
  .get(getTeachers)
  .post(teacherValidation, handleValidationErrors, createTeacher);

router
  .route('/:id')
  .get(getTeacherById)
  .put(teacherValidation, handleValidationErrors, updateTeacher)
  .delete(deleteTeacher);

export default router;

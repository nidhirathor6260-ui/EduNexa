import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  assignTeachers,
  enrollStudents,
} from '../controllers/courseController.js';
import { DEPARTMENTS, COURSE_STATUSES } from '../constants/academic.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

const courseValidation = [
  body('courseName')
    .trim()
    .notEmpty()
    .withMessage('Course name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Course name must be between 2 and 120 characters.'),
  body('courseCode')
    .trim()
    .notEmpty()
    .withMessage('Course code is required.')
    .isLength({ min: 2, max: 25 })
    .withMessage('Course code must be between 2 and 25 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Course description is required.')
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters.'),
  body('department')
    .notEmpty()
    .withMessage('Department is required.')
    .isIn(DEPARTMENTS)
    .withMessage('Please select a valid ABES department.'),
  body('duration')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Duration cannot be empty.'),
  body('semester')
    .notEmpty()
    .withMessage('Semester is required.')
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be between 1 and 8.'),
  body('status')
    .optional()
    .isIn(COURSE_STATUSES)
    .withMessage('Invalid course status.'),
];

router.use(protect);

router
  .route('/')
  .get(getCourses)
  .post(authorizeRoles('Admin'), courseValidation, handleValidationErrors, createCourse);

router
  .route('/:id')
  .get(getCourseById)
  .put(authorizeRoles('Admin'), courseValidation, handleValidationErrors, updateCourse)
  .delete(authorizeRoles('Admin'), deleteCourse);

router.put(
  '/:id/assign-teachers',
  authorizeRoles('Admin'),
  body('teacherIds').isArray().withMessage('teacherIds must be an array.'),
  handleValidationErrors,
  assignTeachers
);

router.put(
  '/:id/enroll-students',
  authorizeRoles('Admin'),
  body('studentIds').isArray().withMessage('studentIds must be an array.'),
  handleValidationErrors,
  enrollStudents
);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getMyStudentDashboard,
} from '../controllers/studentController.js';
import {
  DEPARTMENTS,
  COURSES,
  GENDERS,
  ENROLLMENT_STATUSES,
} from '../models/Student.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

const studentValidation = [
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
  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required.')
    .isLength({ min: 3, max: 30 })
    .withMessage('Roll number must be between 3 and 30 characters.'),
  body('dateOfBirth')
    .notEmpty()
    .withMessage('Date of birth is required.')
    .isISO8601()
    .withMessage('Please provide a valid date of birth.'),
  body('gender')
    .notEmpty()
    .withMessage('Gender is required.')
    .isIn(GENDERS)
    .withMessage('Gender must be Male, Female, or Other.'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required.')
    .isLength({ max: 300 })
    .withMessage('Address cannot exceed 300 characters.'),
  body('department')
    .notEmpty()
    .withMessage('Department is required.')
    .isIn(DEPARTMENTS)
    .withMessage('Please select a valid ABES department.'),
  body('course')
    .notEmpty()
    .withMessage('Course is required.')
    .isIn(COURSES)
    .withMessage('Please select a valid course.'),
  body('semester')
    .notEmpty()
    .withMessage('Semester is required.')
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be an integer between 1 and 8.'),
  body('admissionDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Please provide a valid admission date.'),
  body('enrollmentStatus')
    .optional()
    .isIn(ENROLLMENT_STATUSES)
    .withMessage('Invalid enrollment status.'),
];

router.get('/me/dashboard', protect, authorizeRoles('Student'), getMyStudentDashboard);

router.use(protect, authorizeRoles('Admin'));

router
  .route('/')
  .get(getStudents)
  .post(studentValidation, handleValidationErrors, createStudent);

router
  .route('/:id')
  .get(getStudentById)
  .put(studentValidation, handleValidationErrors, updateStudent)
  .delete(deleteStudent);

export default router;

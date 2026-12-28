import { Router } from 'express';
import { body } from 'express-validator';
import {
  createExamination,
  getExaminations,
  togglePublishExam,
  deleteExamination,
  upsertExamResults,
  getExamResults,
  getMyResults,
} from '../controllers/examController.js';
import { EXAM_TYPES } from '../models/Examination.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/my-results', authorizeRoles('Student'), getMyResults);

router
  .route('/')
  .get(getExaminations)
  .post(
    authorizeRoles('Admin', 'Teacher'),
    [
      body('examName').trim().notEmpty().withMessage('Examination name is required.'),
      body('courseId').notEmpty().withMessage('Course is required.'),
      body('subject').trim().notEmpty().withMessage('Subject is required.'),
      body('examType').isIn(EXAM_TYPES).withMessage('Invalid examination type.'),
      body('examDate').isISO8601().withMessage('Valid exam date is required.'),
      body('maxMarks')
        .isInt({ min: 1, max: 1000 })
        .withMessage('Max marks must be between 1 and 1000.'),
      body('semester')
        .isInt({ min: 1, max: 8 })
        .withMessage('Semester must be between 1 and 8.'),
    ],
    handleValidationErrors,
    createExamination
  );

router.put(
  '/:id/publish',
  authorizeRoles('Admin', 'Teacher'),
  togglePublishExam
);

router.delete('/:id', authorizeRoles('Admin'), deleteExamination);

router
  .route('/:id/results')
  .get(authorizeRoles('Admin', 'Teacher'), getExamResults)
  .post(
    authorizeRoles('Admin', 'Teacher'),
    [
      body('entries')
        .isArray({ min: 1 })
        .withMessage('At least one result entry is required.'),
      body('entries.*.studentId')
        .isMongoId()
        .withMessage('Valid student ID is required.'),
      body('entries.*.obtainedMarks')
        .isNumeric()
        .withMessage('Obtained marks must be numeric.'),
    ],
    handleValidationErrors,
    upsertExamResults
  );

export default router;

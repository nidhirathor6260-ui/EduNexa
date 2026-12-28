import { Router } from 'express';
import { body } from 'express-validator';
import {
  createAssignment,
  getAssignments,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getSubmissions,
  evaluateSubmission,
} from '../controllers/assignmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  uploadAssignmentFile,
  uploadSubmissionFile,
} from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getAssignments)
  .post(
    authorizeRoles('Admin', 'Teacher'),
    uploadAssignmentFile.single('attachment'),
    [
      body('title').trim().notEmpty().withMessage('Title is required.'),
      body('description').trim().notEmpty().withMessage('Description is required.'),
      body('courseId').notEmpty().withMessage('Course is required.'),
      body('dueDate').isISO8601().withMessage('Valid due date is required.'),
      body('maxMarks')
        .isInt({ min: 1, max: 1000 })
        .withMessage('Max marks must be between 1 and 1000.'),
    ],
    handleValidationErrors,
    createAssignment
  );

router
  .route('/:id')
  .put(
    authorizeRoles('Admin', 'Teacher'),
    uploadAssignmentFile.single('attachment'),
    updateAssignment
  )
  .delete(authorizeRoles('Admin', 'Teacher'), deleteAssignment);

router.post(
  '/:id/submit',
  authorizeRoles('Student'),
  uploadSubmissionFile.single('file'),
  submitAssignment
);

router.get(
  '/:id/submissions',
  authorizeRoles('Admin', 'Teacher'),
  getSubmissions
);

router.put(
  '/submissions/:submissionId/evaluate',
  authorizeRoles('Admin', 'Teacher'),
  [
    body('marks').isNumeric().withMessage('Marks must be a number.'),
    body('feedback')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Feedback cannot exceed 1000 characters.'),
  ],
  handleValidationErrors,
  evaluateSubmission
);

export default router;

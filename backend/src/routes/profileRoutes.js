import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadProfileImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getProfile)
  .put(
    [
      body('fullName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters.'),
      body('phone')
        .optional({ values: 'falsy' })
        .trim()
        .matches(/^[0-9+\-\s()]{10,15}$/)
        .withMessage('Please provide a valid phone number (10-15 digits).'),
      body('address')
        .optional()
        .trim()
        .isLength({ max: 300 })
        .withMessage('Address cannot exceed 300 characters.'),
      body('qualification')
        .optional()
        .trim()
        .isLength({ max: 120 })
        .withMessage('Qualification cannot exceed 120 characters.'),
    ],
    handleValidationErrors,
    updateProfile
  );

router.post('/avatar', uploadProfileImage.single('avatar'), uploadAvatar);

export default router;

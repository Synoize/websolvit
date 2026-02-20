import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { uploadAvatar, handleUploadErrors } from '../middleware/upload.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator.js';

const router = express.Router();

// Public routes with rate limiting
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  authController.login
);

router.post(
  '/refresh-token',
  validate(refreshTokenSchema),
  authController.refreshToken
);

// Protected routes
router.get('/me', protect, authController.getMe);

router.patch(
  '/update-profile',
  protect,
  validate(updateProfileSchema),
  authController.updateProfile
);

router.post(
  '/change-password',
  protect,
  validate(changePasswordSchema),
  authController.changePassword
);

router.post('/logout', protect, authController.logout);

// Avatar upload and delete routes
router.post(
  '/upload-avatar',
  protect,
  handleUploadErrors(uploadAvatar),
  authController.uploadAvatar
);

router.delete('/avatar', protect, authController.deleteAvatar);

export default router;

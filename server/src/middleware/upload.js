import multer from 'multer';
import path from 'path';
import fs from 'fs';
import AppError from '../utils/AppError.js';

/**
 * Multer Configuration for File Uploads
 * Handles avatar uploads with role-based directory structure
 */

// Allowed image mime types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Ensure directory exists
 * @param {string} dirPath - Directory path
 */
const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

/**
 * Get upload path based on user role
 * @param {string} role - User role
 * @returns {string} - Upload directory path
 */
const getUploadPath = (role) => {
  const basePath = 'uploads/avatars';
  const rolePath = path.join(basePath, role.toLowerCase());
  ensureDirExists(rolePath);
  return rolePath;
};

/**
 * Generate unique filename
 * @param {Object} req - Express request
 * @param {Object} file - Multer file object
 * @returns {string} - Unique filename
 */
const generateFilename = (req, file) => {
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
  const extension = path.extname(file.originalname).toLowerCase();
  return `avatar-${req.user.username}${extension}`;
};

/**
 * Storage configuration
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Get user's role from req.user (set by auth middleware)
    const role = req.user?.role || 'client';
    const uploadPath = getUploadPath(role);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const filename = generateFilename(req, file);
    cb(null, filename);
  }
});

/**
 * File filter - only allow images
 */
const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files (JPEG, PNG, GIF, WebP) are allowed', 400), false);
  }
};

/**
 * Multer upload instance
 */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1 // Only allow 1 file per request
  }
});

/**
 * Avatar upload middleware - single file upload
 */
const uploadAvatar = upload.single('avatar');

/**
 * Wrapper to handle multer errors
 * @param {Function} middleware - Multer middleware
 * @returns {Function} - Express middleware
 */
const handleUploadErrors = (middleware) => {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        // Multer-specific errors
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('File too large. Maximum size is 5MB.', 400));
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(new AppError('Unexpected field. Use "avatar" as the field name.', 400));
        }
        return next(new AppError(`Upload error: ${err.message}`, 400));
      }
      if (err) {
        // Other errors (like our fileFilter error)
        return next(err);
      }
      next();
    });
  };
};

/**
 * Delete old avatar file
 * @param {string} avatarPath - Path to old avatar
 */
const deleteOldAvatar = (avatarPath) => {
  if (!avatarPath) return;
  
  const fullPath = path.join(process.cwd(), avatarPath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

/**
 * Get avatar URL for client
 * @param {string} filename - Avatar filename
 * @param {string} role - User role
 * @returns {string} - Full URL path
 */
const getAvatarUrl = (filename, role) => {
  if (!filename) return null;
  return `/uploads/${role.toLowerCase()}/${filename}`;
};

export {
  uploadAvatar,
  handleUploadErrors,
  deleteOldAvatar,
  getAvatarUrl,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE
};

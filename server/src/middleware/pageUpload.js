import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the current filename and directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure storage for page images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Create destination folder based on section type
    let uploadPath = 'uploads/pages/';
    
    // Determine subfolder based on section type if available in request
    if (req.body.content && Array.isArray(req.body.content)) {
      // If we have content sections, we could organize by type, but for now use general
      uploadPath += 'general/';
    } else {
      uploadPath += 'general/';
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Create unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'page-' + uniqueSuffix + ext);
  }
});

// File filter to allow only images
const fileFilter = (req, file, cb) => {
  // Allow only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Configure multer with storage and file filter
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Export single and multiple upload handlers
export const uploadSinglePageImage = upload.single('image');
export const uploadMultiplePageImages = upload.array('images');

// Middleware to handle upload errors
export const handlePageUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'fail',
        message: 'File size too large. Maximum size is 5MB.'
      });
    }
  } else if (err) {
    return res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
  next(err);
};
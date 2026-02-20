import express from 'express';
import * as pageController from '../controllers/page.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { z } from 'zod';
import {
    createPageSchema,
    updatePageSchema,
    addSectionSchema,
    updateSectionSchema,
    changePageStatusSchema,
    paginationQuerySchema,
    slugParamSchema,
    idParamSchema
} from '../validators/page.validator.js';
import { uploadAvatar, handleUploadErrors } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', validate({ query: paginationQuerySchema }), pageController.getAllPages);
router.get('/navigation', pageController.getPagesForNavigation);
router.get('/featured', pageController.getFeaturedPages);
router.get('/:slug', validate({ params: slugParamSchema }), pageController.getPageBySlug);

// Protected routes - Admin only
router.use(protect);
router.use(restrictTo('admin'));

// Admin routes
router.post('/', validate({ body: createPageSchema }), pageController.createPage);

router.route('/id/:id')
    .get(validate({ params: idParamSchema }), pageController.getPageById)
    .patch(validate({ params: idParamSchema, body: updatePageSchema }), pageController.updatePage)
    .delete(validate({ params: idParamSchema }), pageController.deletePage);

router.patch(
    '/:id/status',
    validate({ params: idParamSchema, body: changePageStatusSchema }),
    pageController.changePageStatus
);

router.route('/:id/sections')
    .post(validate({ params: idParamSchema, body: addSectionSchema }), pageController.addSection);

// Separate param validation for section routes
const sectionIdParamSchema = z.object({
    id: idParamSchema.shape.id,
    sectionId: idParamSchema.shape.id
});

router.route('/:id/sections/:sectionId')
    .patch(validate({ params: sectionIdParamSchema, body: updateSectionSchema }), pageController.updateSection)
    .delete(validate({ params: sectionIdParamSchema }), pageController.deleteSection);

// Image upload routes
router.post(
    '/:id/sections/:sectionId/upload-image',
    handleUploadErrors(uploadAvatar),
    pageController.uploadSectionImage
);

router.post(
    '/:id/upload-featured-image',
    handleUploadErrors(uploadAvatar),
    pageController.uploadFeaturedImage
);

export default router;
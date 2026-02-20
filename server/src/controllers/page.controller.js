import Page from '../models/Page.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import { deleteOldAvatar } from '../middleware/upload.js';
import path from 'path';

/**
 * Page Controller
 * Handles all page-related operations
 */

/**
 * @desc    Create a new page
 * @route   POST /api/pages
 * @access  Private/Admin
 */
const createPage = catchAsync(async (req, res, next) => {
  const { title, slug, status, content, seo, description } = req.body;

  // Check if page with this slug already exists
  const existingPage = await Page.findOne({ slug });
  if (existingPage) {
    return next(new AppError('Page with this slug already exists', 400));
  }

  // Create new page
  const newPage = await Page.create({
    title,
    slug,
    description,
    content: content || [],
    seo: seo || {},
    author: req.user.id,
    status: status || 'draft',
    showInNavigation: req.body.showInNavigation || false,
    navOrder: req.body.navOrder || 0,
    isFeatured: req.body.isFeatured || false,
    tags: req.body.tags || [],
    featuredImage: req.body.featuredImage || null,
    parentPage: req.body.parentPage || null
  });

  res.status(201).json({
    status: 'success',
    message: 'Page created successfully',
    data: {
      page: newPage
    }
  });
});

/**
 * @desc    Get all pages with pagination
 * @route   GET /api/pages
 * @access  Public
 */
const getAllPages = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const sort = req.query.sort || '-createdAt';
  
  const filter = {};
  
  // Add filters based on query parameters
  if (req.query.status) {
    filter.status = req.query.status;
  }
  
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } }
    ];
  }
  
  if (req.query.author) {
    filter.author = req.query.author;
  }

  const pages = await Page.find(filter)
    .populate('author', 'firstName lastName username email role')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Page.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: pages.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: {
      pages
    }
  });
});

/**
 * @desc    Get a single page by slug
 * @route   GET /api/pages/:slug
 * @access  Public
 */
const getPageBySlug = catchAsync(async (req, res, next) => {
  const { slug } = req.params;

  const page = await Page.findOne({ slug })
    .populate('author', 'firstName lastName username email role')
    .populate('parentPage', 'title slug');

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  // Only allow access to published pages for public, drafts/archived require admin
  if (page.status !== 'published' && (!req.user || req.user.role !== 'admin')) {
    return next(new AppError('Page not found', 404));
  }

  // Increment view count
  await Page.findByIdAndUpdate(page._id, { $inc: { viewCount: 1 } });

  res.status(200).json({
    status: 'success',
    data: {
      page
    }
  });
});

/**
 * @desc    Get a single page by ID
 * @route   GET /api/pages/id/:id
 * @access  Private/Admin
 */
const getPageById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const page = await Page.findById(id)
    .populate('author', 'firstName lastName username email role')
    .populate('parentPage', 'title slug');

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      page
    }
  });
});

/**
 * @desc    Update a page
 * @route   PATCH /api/pages/:id
 * @access  Private/Admin
 */
const updatePage = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const updateData = { ...req.body };

  // Remove fields that shouldn't be updated here
  delete updateData._id;
  delete updateData.__v;
  delete updateData.createdAt;
  delete updateData.updatedAt;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  // Check if slug is being changed and if new slug already exists
  if (updateData.slug && updateData.slug !== page.slug) {
    const existingPage = await Page.findOne({ slug: updateData.slug });
    if (existingPage) {
      return next(new AppError('Page with this slug already exists', 400));
    }
  }

  // Update page
  const updatedPage = await Page.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  ).populate('author', 'firstName lastName username email role');

  res.status(200).json({
    status: 'success',
    message: 'Page updated successfully',
    data: {
      page: updatedPage
    }
  });
});

/**
 * @desc    Delete a page
 * @route   DELETE /api/pages/:id
 * @access  Private/Admin
 */
const deletePage = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  await Page.findByIdAndDelete(id);

  res.status(200).json({
    status: 'success',
    message: 'Page deleted successfully'
  });
});

/**
 * @desc    Add a section to a page
 * @route   POST /api/pages/:id/sections
 * @access  Private/Admin
 */
const addSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { section } = req.body;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  const updatedPage = await page.addSection(section);

  res.status(200).json({
    status: 'success',
    message: 'Section added successfully',
    data: {
      page: updatedPage
    }
  });
});

/**
 * @desc    Update a section in a page
 * @route   PATCH /api/pages/:id/sections/:sectionId
 * @access  Private/Admin
 */
const updateSection = catchAsync(async (req, res, next) => {
  const { id, sectionId } = req.params;
  const updateData = req.body.section;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  const updatedPage = await page.updateSection(sectionId, updateData);

  res.status(200).json({
    status: 'success',
    message: 'Section updated successfully',
    data: {
      page: updatedPage
    }
  });
});

/**
 * @desc    Delete a section from a page
 * @route   DELETE /api/pages/:id/sections/:sectionId
 * @access  Private/Admin
 */
const deleteSection = catchAsync(async (req, res, next) => {
  const { id, sectionId } = req.params;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  const updatedPage = await page.deleteSection(sectionId);

  res.status(200).json({
    status: 'success',
    message: 'Section deleted successfully',
    data: {
      page: updatedPage
    }
  });
});

/**
 * @desc    Change page status
 * @route   PATCH /api/pages/:id/status
 * @access  Private/Admin
 */
const changePageStatus = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  page.status = status;
  
  if (status === 'published' && !page.publishedAt) {
    page.publishedAt = new Date();
  }

  await page.save();

  res.status(200).json({
    status: 'success',
    message: `Page status changed to ${status}`,
    data: {
      page
    }
  });
});

/**
 * @desc    Get pages for navigation
 * @route   GET /api/pages/navigation
 * @access  Public
 */
const getPagesForNavigation = catchAsync(async (req, res, next) => {
  const pages = await Page.findForNavigation();

  res.status(200).json({
    status: 'success',
    data: {
      pages
    }
  });
});

/**
 * @desc    Get featured pages
 * @route   GET /api/pages/featured
 * @access  Public
 */
const getFeaturedPages = catchAsync(async (req, res, next) => {
  const pages = await Page.find({ 
    status: 'published', 
    isFeatured: true 
  })
  .populate('author', 'firstName lastName username')
  .sort({ publishedAt: -1 })
  .limit(10);

  res.status(200).json({
    status: 'success',
    data: {
      pages
    }
  });
});

/**
 * @desc    Upload image for a page section
 * @route   POST /api/pages/:id/sections/:sectionId/upload-image
 * @access  Private/Admin
 */
const uploadSectionImage = catchAsync(async (req, res, next) => {
  const { id, sectionId } = req.params;

  if (!req.file) {
    return next(new AppError('Please upload an image file', 400));
  }

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  // Find the section
  const section = page.content.id(sectionId);
  if (!section) {
    return next(new AppError('Section not found', 404));
  }

  // Delete old image if exists
  if (section.image && section.image.url) {
    const oldImagePath = section.image.url.replace('/uploads/', 'uploads/');
    deleteOldAvatar(oldImagePath);
  }

  // Get the relative path for storage in DB
  const imageUrl = `/uploads/avatars/${req.user.role}/${req.file.filename}`;
  
  // Update section with new image URL
  section.image = {
    url: imageUrl,
    alt: section.image?.alt || '',
    caption: section.image?.caption || ''
  };

  await page.save();

  res.status(200).json({
    status: 'success',
    message: 'Section image uploaded successfully',
    data: {
      image: section.image
    },
  });
});

/**
 * @desc    Upload featured image for a page
 * @route   POST /api/pages/:id/upload-featured-image
 * @access  Private/Admin
 */
const uploadFeaturedImage = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (!req.file) {
    return next(new AppError('Please upload an image file', 400));
  }

  const page = await Page.findById(id);

  if (!page) {
    return next(new AppError('Page not found', 404));
  }

  // Delete old featured image if exists
  if (page.featuredImage && page.featuredImage.url) {
    const oldImagePath = page.featuredImage.url.replace('/uploads/', 'uploads/');
    deleteOldAvatar(oldImagePath);
  }

  // Get the relative path for storage in DB
  const imageUrl = `/uploads/avatars/${req.user.role}/${req.file.filename}`;
  
  // Update page with new featured image URL
  page.featuredImage = {
    url: imageUrl,
    alt: page.featuredImage?.alt || '',
    caption: page.featuredImage?.caption || ''
  };

  await page.save();

  res.status(200).json({
    status: 'success',
    message: 'Featured image uploaded successfully',
    data: {
      image: page.featuredImage
    },
  });
});

export {
  createPage,
  getAllPages,
  getPageBySlug,
  getPageById,
  updatePage,
  deletePage,
  addSection,
  updateSection,
  deleteSection,
  changePageStatus,
  getPagesForNavigation,
  getFeaturedPages,
  uploadSectionImage,
  uploadFeaturedImage
};
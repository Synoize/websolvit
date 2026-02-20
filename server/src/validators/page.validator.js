import { z } from 'zod';

/**
 * Page Validation Schemas
 * Zod schemas for validating page-related requests
 */

// Section validation schema
const sectionSchema = z.object({
  title: z
    .string({ required_error: 'Section title is required' })
    .min(1, 'Title is required')
    .max(200, 'Title cannot exceed 200 characters')
    .trim(),
  content: z
    .string({ required_error: 'Section content is required' })
    .min(1, 'Content is required')
    .max(10000, 'Content cannot exceed 10000 characters')
    .trim(),
  type: z
    .enum(['text', 'image', 'video', 'gallery', 'quote', 'callout'])
    .default('text'),
  image: z
    .object({
      url: z.string().url('Image URL must be a valid URL').optional().or(z.literal('')),
      alt: z.string().max(200, 'Alt text cannot exceed 200 characters').optional().or(z.literal('')),
      caption: z.string().max(500, 'Caption cannot exceed 500 characters').optional().or(z.literal(''))
    })
    .optional()
    .nullable(),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true)
}).strict();

// SEO validation schema
const seoSchema = z.object({
  metaTitle: z
    .string()
    .max(60, 'Meta title should not exceed 60 characters')
    .optional()
    .or(z.literal(''))
    .transform((val) => val || undefined),
  metaDescription: z
    .string()
    .max(160, 'Meta description should not exceed 160 characters')
    .optional()
    .or(z.literal(''))
    .transform((val) => val || undefined),
  keywords: z.array(z.string().trim()).optional().default([]),
  slug: z
    .string({ required_error: 'SEO slug is required' })
    .min(1, 'SEO slug is required')
    .max(200, 'SEO slug cannot exceed 200 characters')
    .regex(/^[a-z0-9-]+$/, 'SEO slug can only contain lowercase letters, numbers, and hyphens')
    .trim(),
  canonicalUrl: z.string().url('Canonical URL must be a valid URL').optional().or(z.literal('')),
  robots: z
    .enum(['index, follow', 'noindex, nofollow', 'index, nofollow', 'noindex, follow'])
    .default('index, follow')
}).strict();

// Base page schema
const basePageSchema = z.object({
  title: z
    .string({ required_error: 'Page title is required' })
    .min(1, 'Title is required')
    .max(200, 'Title cannot exceed 200 characters')
    .trim(),
  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .or(z.literal(''))
    .transform((val) => val || undefined),
  slug: z
    .string({ required_error: 'Page slug is required' })
    .min(1, 'Slug is required')
    .max(200, 'Slug cannot exceed 200 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .trim(),
  content: z.array(sectionSchema).optional().default([]),
  seo: seoSchema.optional().nullable(),
  status: z
    .enum(['draft', 'published', 'archived'])
    .default('draft'),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string().trim()).optional().default([]),
  featuredImage: z
    .object({
      url: z.string().url('Featured image URL must be a valid URL').optional().or(z.literal('')),
      alt: z.string().max(200, 'Alt text cannot exceed 200 characters').optional().or(z.literal('')),
      caption: z.string().max(500, 'Caption cannot exceed 500 characters').optional().or(z.literal(''))
    })
    .optional()
    .nullable(),
  navOrder: z.number().int().default(0),
  showInNavigation: z.boolean().default(false),
  parentPage: z.string().optional().or(z.literal(''))
}).strict();

// Create page schema
const createPageSchema = basePageSchema.refine(
  (data) => {
    // If page is published, it must have content
    if (data.status === 'published' && (!data.content || data.content.length === 0)) {
      return false;
    }
    return true;
  },
  {
    message: 'Published pages must have at least one content section',
    path: ['content']
  }
);

// Update page schema (all fields optional)
const updatePageSchema = basePageSchema.partial().refine(
  (data) => {
    // If status is changing to published, ensure content exists if provided
    if (data.status === 'published' && data.content && data.content.length === 0) {
      return false;
    }
    return true;
  },
  {
    message: 'Published pages must have at least one content section',
    path: ['content']
  }
);

// Add section schema
const addSectionSchema = z.object({
  section: sectionSchema
});

// Update section schema
const updateSectionSchema = z.object({
  section: sectionSchema.partial()
});

// Delete section schema
const deleteSectionSchema = z.object({
  sectionId: z.string({ required_error: 'Section ID is required' })
});

// Change page status schema
const changePageStatusSchema = z.object({
  status: z.enum(['draft', 'published', 'archived'], {
    required_error: 'Status is required'
  })
});

// Pagination query schema
const paginationQuerySchema = z.object({
  page: z.preprocess((val) => {
    if (typeof val === 'string') return parseInt(val, 10);
    if (typeof val === 'number') return val;
    return 1;
  }, z.number().min(1).default(1)),
  limit: z.preprocess((val) => {
    if (typeof val === 'string') return parseInt(val, 10);
    if (typeof val === 'number') return val;
    return 10;
  }, z.number().min(1).max(100).default(10)),
  sort: z.string().optional().default('-createdAt'),
  search: z.string().optional().default(''),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  author: z.string().optional()
});

// Slug param schema
const slugParamSchema = z.object({
  slug: z.string({ required_error: 'Page slug is required' })
});

// ID param schema
const idParamSchema = z.object({
  id: z.string({ required_error: 'ID is required' })
});

export {
  createPageSchema,
  updatePageSchema,
  addSectionSchema,
  updateSectionSchema,
  deleteSectionSchema,
  changePageStatusSchema,
  paginationQuerySchema,
  slugParamSchema,
  idParamSchema,
  sectionSchema,
  seoSchema
};

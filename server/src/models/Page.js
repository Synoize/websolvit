import mongoose from 'mongoose';

/**
 * Section Schema for Page Content
 * Defines structure for different content sections on a page
 */
const sectionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Section title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Section content is required'],
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'gallery', 'quote', 'callout'],
    default: 'text'
  },
  image: {
    url: String,
    alt: String,
    caption: String
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  _id: false // Prevent creating _id for subdocuments
});

/**
 * SEO Schema
 * Defines SEO-related fields for a page
 */
const seoSchema = new mongoose.Schema({
  metaTitle: {
    type: String,
    maxlength: [60, 'Meta title should not exceed 60 characters'],
    trim: true
  },
  metaDescription: {
    type: String,
    maxlength: [160, 'Meta description should not exceed 160 characters'],
    trim: true
  },
  keywords: [{
    type: String,
    trim: true
  }],
  slug: {
    type: String,
    required: [true, 'Page slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  canonicalUrl: String,
  robots: {
    type: String,
    enum: ['index, follow', 'noindex, nofollow', 'index, nofollow', 'noindex, follow'],
    default: 'index, follow'
  }
}, {
  _id: false
});

/**
 * Page Schema
 * Main schema for website pages
 */
const pageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Page title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  slug: {
    type: String,
    required: [true, 'Page slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  content: [sectionSchema], // Array of content sections
  seo: seoSchema,
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  },
  publishedAt: {
    type: Date
  },
  tags: [{
    type: String,
    trim: true
  }],
  featuredImage: {
    url: String,
    alt: String,
    caption: String
  },
  navOrder: {
    type: Number,
    default: 0
  },
  showInNavigation: {
    type: Boolean,
    default: false
  },
  parentPage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
// Note: slug index is automatically created by unique: true property in schema
pageSchema.index({ status: 1 });
pageSchema.index({ author: 1 });
pageSchema.index({ isFeatured: 1 });
pageSchema.index({ showInNavigation: 1, navOrder: 1 });
pageSchema.index({ createdAt: -1 });

// Virtual for full URL
pageSchema.virtual('fullUrl').get(function() {
  return `/pages/${this.slug}`;
});

// Virtual for content count - FIXED
pageSchema.virtual('sectionCount').get(function() {
  return this.content ? this.content.length : 0;
});

// Pre-save hook to set publishedAt when status changes to published
pageSchema.pre('save', function() {
  if (this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
});

// Method to add a section
pageSchema.methods.addSection = async function(sectionData) {
  this.content.push(sectionData);
  this.content.sort((a, b) => a.order - b.order);
  return await this.save();
};

// Method to update a section
pageSchema.methods.updateSection = async function(sectionId, updateData) {
  const section = this.content.id(sectionId);
  if (section) {
    Object.assign(section, updateData);
    this.content.sort((a, b) => a.order - b.order);
    return await this.save();
  }
  throw new Error('Section not found');
};

// Method to delete a section
pageSchema.methods.deleteSection = async function(sectionId) {
  this.content.pull({ _id: sectionId });
  return await this.save();
};

// Static method to find published pages
pageSchema.statics.findPublished = function() {
  return this.find({ status: 'published' });
};

// Static method to find pages for navigation
pageSchema.statics.findForNavigation = function() {
  return this.find({ showInNavigation: true, status: 'published' })
    .sort({ navOrder: 1, title: 1 })
    .select('title slug navOrder');
};

const Page = mongoose.model('Page', pageSchema);

export default Page;
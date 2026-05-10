const mongoose = require('mongoose');
const slugify = require('slugify');

const exerciseSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Exercise question is required'],
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'text'],
    default: 'multiple-choice',
  },
  options: [String],
  correctAnswer: {
    type: String,
    required: [true, 'Correct answer is required'],
  },
  points: {
    type: Number,
    default: 10,
  },
});

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Content title is required'],
  },
  type: {
    type: String,
    enum: ['video', 'document', 'exercise', 'text'],
    required: [true, 'Content type is required'],
  },
  url: {
    type: String,
    default: '',
  },
  text: {
    type: String,
    default: '',
  },
  duration: {
    type: Number, // in minutes
    default: 0,
  },
  fileSize: {
    type: Number, // in bytes
    default: 0,
  },
  exercises: [exerciseSchema],
  order: {
    type: Number,
    default: 0,
  },
});

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Module title is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  order: {
    type: Number,
    default: 0,
  },
  content: [contentSchema],
  duration: {
    type: Number, // total duration in minutes
    default: 0,
  },
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    slug: String,
    description: {
      type: String,
      required: [true, 'Course description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    teacher: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'unpublished', 'rejected'],
      default: 'draft',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    modules: [moduleSchema],
    tags: [String],
    enrollmentCount: {
      type: Number,
      default: 0,
    },
    totalDuration: {
      type: Number, // in minutes
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
courseSchema.index({ title: 'text', description: 'text', subject: 'text' });
courseSchema.index({ teacher: 1 });
courseSchema.index({ status: 1 });
courseSchema.index({ subject: 1 });
courseSchema.index({ difficulty: 1 });
courseSchema.index({ slug: 1 });

// Generate slug from title
courseSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }

  // Calculate total duration from modules
  if (this.modules && this.modules.length > 0) {
    this.totalDuration = this.modules.reduce((total, mod) => {
      const moduleDuration = mod.content
        ? mod.content.reduce((sum, c) => sum + (c.duration || 0), 0)
        : 0;
      mod.duration = moduleDuration;
      return total + moduleDuration;
    }, 0);
  }

  next();
});

// Virtual for enrollment
courseSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'course',
  justOne: false,
});

module.exports = mongoose.model('Course', courseSchema);

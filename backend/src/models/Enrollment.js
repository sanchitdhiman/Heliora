const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.ObjectId,
      ref: 'Course',
      required: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedModules: [
      {
        moduleId: {
          type: mongoose.Schema.ObjectId,
        },
        completedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    completedContent: [
      {
        contentId: {
          type: mongoose.Schema.ObjectId,
        },
        completedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    exerciseScores: [
      {
        exerciseId: {
          type: mongoose.Schema.ObjectId,
        },
        score: Number,
        maxScore: Number,
        answers: [String],
        submittedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'completed', 'dropped'],
      default: 'active',
    },
    completedAt: Date,
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index: one enrollment per student per course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ student: 1 });
enrollmentSchema.index({ course: 1 });

// Calculate progress based on completed content
enrollmentSchema.methods.calculateProgress = function (totalContentCount) {
  if (totalContentCount === 0) return 0;
  this.progress = Math.round(
    (this.completedContent.length / totalContentCount) * 100
  );
  if (this.progress >= 100) {
    this.progress = 100;
    this.status = 'completed';
    this.completedAt = new Date();
  }
  return this.progress;
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);

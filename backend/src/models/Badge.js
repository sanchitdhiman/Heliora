const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Badge name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Badge description is required'],
    },
    icon: {
      type: String,
      required: [true, 'Badge icon is required'],
    },
    criteria: {
      type: {
        type: String,
        enum: [
          'first_enrollment',
          'first_module_completed',
          'course_completed',
          'courses_completed_count',
          'perfect_score',
          'streak',
        ],
        required: true,
      },
      value: {
        type: Number,
        default: 1,
      },
    },
    color: {
      type: String,
      default: '#6366f1',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Badge', badgeSchema);

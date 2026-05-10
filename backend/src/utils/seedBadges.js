const Badge = require('../models/Badge');
const logger = require('./logger');

const defaultBadges = [
  {
    name: 'First Steps',
    description: 'Enrolled in your first course',
    icon: '🎯',
    criteria: { type: 'first_enrollment', value: 1 },
    color: '#6366f1',
  },
  {
    name: 'Module Master',
    description: 'Completed your first module',
    icon: '📚',
    criteria: { type: 'first_module_completed', value: 1 },
    color: '#8b5cf6',
  },
  {
    name: 'Course Champion',
    description: 'Completed your first course',
    icon: '🏆',
    criteria: { type: 'course_completed', value: 1 },
    color: '#f59e0b',
  },
  {
    name: 'Scholar',
    description: 'Completed 5 courses',
    icon: '🎓',
    criteria: { type: 'courses_completed_count', value: 5 },
    color: '#10b981',
  },
  {
    name: 'Perfectionist',
    description: 'Got a perfect score on an exercise',
    icon: '💯',
    criteria: { type: 'perfect_score', value: 1 },
    color: '#ef4444',
  },
  {
    name: 'Dedicated Learner',
    description: 'Maintained a 7-day learning streak',
    icon: '🔥',
    criteria: { type: 'streak', value: 7 },
    color: '#f97316',
  },
];

const seedBadges = async () => {
  try {
    const count = await Badge.countDocuments();
    if (count === 0) {
      await Badge.insertMany(defaultBadges);
      logger.info('Default badges seeded successfully');
    }
  } catch (error) {
    logger.error(`Badge seeding error: ${error.message}`);
  }
};

module.exports = seedBadges;

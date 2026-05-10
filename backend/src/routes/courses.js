const express = require('express');
const router = express.Router();
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, togglePublish, addModule, updateModule, deleteModule, reorderModules } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');
const { courseValidation, validateObjectId } = require('../middleware/validation');

// Public/filtered routes
router.get('/', getCourses);
router.get('/:id', getCourse);

// Teacher routes
router.post('/', protect, authorize('teacher'), courseValidation, createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);
router.put('/:id/publish', protect, authorize('teacher'), togglePublish);

// Module management
router.post('/:id/modules', protect, authorize('teacher'), addModule);
router.put('/:id/modules/reorder', protect, authorize('teacher'), reorderModules);
router.put('/:id/modules/:moduleId', protect, authorize('teacher'), updateModule);
router.delete('/:id/modules/:moduleId', protect, authorize('teacher'), deleteModule);

module.exports = router;

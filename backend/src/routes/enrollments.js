const express = require('express');
const router = express.Router();
const { enrollInCourse, getMyEnrollments, getEnrollment, updateProgress, submitExercise, getCourseStudents } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/:courseId', protect, authorize('student'), enrollInCourse);
router.get('/my', protect, authorize('student'), getMyEnrollments);
router.get('/:id', protect, getEnrollment);
router.put('/:id/progress', protect, authorize('student'), updateProgress);
router.post('/:id/exercise', protect, authorize('student'), submitExercise);
router.get('/course/:courseId', protect, authorize('teacher', 'admin'), getCourseStudents);

module.exports = router;

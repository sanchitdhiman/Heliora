const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, deleteUser, getPendingCourses, moderateCourse, getAnalytics } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/courses/pending', getPendingCourses);
router.put('/courses/:id/moderate', moderateCourse);
router.get('/analytics', getAnalytics);

module.exports = router;

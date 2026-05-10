const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/error');
const logger = require('../utils/logger');

exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search, sort = '-createdAt' } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const total = await User.countDocuments(query);
    const users = await User.find(query).sort(sort).skip((page - 1) * limit).limit(parseInt(limit));
    res.status(200).json({ success: true, count: users.length, total, totalPages: Math.ceil(total / limit), currentPage: parseInt(page), users });
  } catch (error) { next(error); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isActive, bio } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, email, role, isActive, bio }, { new: true, runValidators: true });
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    if (user.role === 'admin') return next(new AppError('Cannot delete admin user', 400));
    await Enrollment.deleteMany({ student: user._id });
    if (user.role === 'teacher') {
      const courses = await Course.find({ teacher: user._id });
      for (const c of courses) { await Enrollment.deleteMany({ course: c._id }); }
      await Course.deleteMany({ teacher: user._id });
    }
    await user.deleteOne();
    logger.info(`User deleted: ${user.email}`);
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) { next(error); }
};

exports.getPendingCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ status: 'pending' }).populate('teacher', 'name email avatar').sort('-createdAt');
    res.status(200).json({ success: true, count: courses.length, courses });
  } catch (error) { next(error); }
};

exports.moderateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    const { action, reason } = req.body;
    if (action === 'approve') {
      course.status = 'published';
      await Notification.create({ user: course.teacher, type: 'course_approved', title: 'Course Approved!', message: `Your course "${course.title}" has been approved and published.`, data: { courseId: course._id } });
    } else if (action === 'reject') {
      course.status = 'rejected';
      course.rejectionReason = reason || '';
      await Notification.create({ user: course.teacher, type: 'course_rejected', title: 'Course Rejected', message: `Your course "${course.title}" was rejected. Reason: ${reason || 'No reason provided.'}`, data: { courseId: course._id } });
    }
    await course.save();
    logger.info(`Course ${action}d: ${course.title}`);
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalTeachers, totalStudents, totalCourses, publishedCourses, pendingCourses, totalEnrollments, completedEnrollments] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: 'teacher' }), User.countDocuments({ role: 'student' }),
      Course.countDocuments(), Course.countDocuments({ status: 'published' }), Course.countDocuments({ status: 'pending' }),
      Enrollment.countDocuments(), Enrollment.countDocuments({ status: 'completed' }),
    ]);
    const recentUsers = await User.find().sort('-createdAt').limit(5).select('name email role createdAt');
    const recentCourses = await Course.find().sort('-createdAt').limit(5).populate('teacher', 'name').select('title status createdAt teacher');
    const topCourses = await Course.find({ status: 'published' }).sort('-enrollmentCount').limit(5).select('title enrollmentCount subject');
    res.status(200).json({
      success: true, analytics: {
        users: { total: totalUsers, teachers: totalTeachers, students: totalStudents },
        courses: { total: totalCourses, published: publishedCourses, pending: pendingCourses },
        enrollments: { total: totalEnrollments, completed: completedEnrollments },
        recentUsers, recentCourses, topCourses,
      },
    });
  } catch (error) { next(error); }
};

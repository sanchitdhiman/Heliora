const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { AppError } = require('../middleware/error');
const logger = require('../utils/logger');

exports.getCourses = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, search, subject, difficulty, teacher, status, sort = '-createdAt' } = req.query;
    const query = {};

    if (!req.user || req.user.role === 'student') {
      query.status = 'published';
    } else if (req.user.role === 'teacher') {
      if (teacher === 'me') query.teacher = req.user.id;
      else query.status = 'published';
    } else if (req.user.role === 'admin' && status) {
      query.status = status;
    }

    if (subject) query.subject = { $regex: subject, $options: 'i' };
    if (difficulty) query.difficulty = difficulty;
    if (teacher && teacher !== 'me') query.teacher = teacher;
    if (search) query.$text = { $search: search };

    const total = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate('teacher', 'name email avatar bio')
      .sort(sort).skip((page - 1) * limit).limit(parseInt(limit));

    res.status(200).json({ success: true, count: courses.length, total, totalPages: Math.ceil(total / limit), currentPage: parseInt(page), courses });
  } catch (error) { next(error); }
};

exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email avatar bio');
    if (!course) return next(new AppError('Course not found', 404));

    let enrollment = null;
    if (req.user && req.user.role === 'student') {
      enrollment = await Enrollment.findOne({ student: req.user.id, course: course._id });
    }
    res.status(200).json({ success: true, course, enrollment });
  } catch (error) { next(error); }
};

exports.createCourse = async (req, res, next) => {
  try {
    req.body.teacher = req.user.id;
    const course = await Course.create(req.body);
    logger.info(`Course created: ${course.title} by ${req.user.email}`);
    res.status(201).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update this course', 403));
    }
    course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('teacher', 'name email avatar bio');
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete this course', 403));
    }
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    logger.info(`Course deleted: ${course.title}`);
    res.status(200).json({ success: true, message: 'Course deleted successfully' });
  } catch (error) { next(error); }
};

exports.togglePublish = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    const { action } = req.body;
    if (action === 'publish') {
      if (course.modules.length === 0) return next(new AppError('Cannot publish a course with no modules', 400));
      course.status = 'pending';
    } else if (action === 'unpublish') {
      course.status = 'unpublished';
    }
    await course.save();
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.addModule = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    course.modules.push({ ...req.body, order: course.modules.length });
    await course.save();
    res.status(201).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.updateModule = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    const mod = course.modules.id(req.params.moduleId);
    if (!mod) return next(new AppError('Module not found', 404));
    Object.assign(mod, req.body);
    await course.save();
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.deleteModule = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    course.modules.pull(req.params.moduleId);
    course.modules.forEach((m, i) => { m.order = i; });
    await course.save();
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

exports.reorderModules = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    const { moduleOrder } = req.body;
    moduleOrder.forEach((id, i) => { const m = course.modules.id(id); if (m) m.order = i; });
    course.modules.sort((a, b) => a.order - b.order);
    await course.save();
    res.status(200).json({ success: true, course });
  } catch (error) { next(error); }
};

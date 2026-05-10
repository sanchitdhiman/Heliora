const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const Badge = require('../models/Badge');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/error');
const logger = require('../utils/logger');

exports.enrollInCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.status !== 'published') return next(new AppError('Course is not available for enrollment', 400));

    const existing = await Enrollment.findOne({ student: req.user.id, course: course._id });
    if (existing) return next(new AppError('Already enrolled in this course', 400));

    const enrollment = await Enrollment.create({ student: req.user.id, course: course._id });
    course.enrollmentCount += 1;
    await course.save({ validateBeforeSave: false });

    // Notify teacher
    await Notification.create({
      user: course.teacher, type: 'enrollment', title: 'New Enrollment',
      message: `${req.user.name} enrolled in "${course.title}"`,
      data: { courseId: course._id, studentId: req.user.id },
    });

    // Check for first enrollment badge
    const enrollmentCount = await Enrollment.countDocuments({ student: req.user.id });
    if (enrollmentCount === 1) {
      const badge = await Badge.findOne({ 'criteria.type': 'first_enrollment' });
      if (badge) {
        await User.findByIdAndUpdate(req.user.id, { $push: { badges: { badge: badge._id } } });
        await Notification.create({
          user: req.user.id, type: 'badge_earned', title: 'Badge Earned!',
          message: `You earned the "${badge.name}" badge!`, data: { badgeId: badge._id },
        });
      }
    }

    // Emit real-time event
    const io = req.app.get('io');
    if (io) io.to(`teacher_${course.teacher}`).emit('new_enrollment', { course: course.title, student: req.user.name });

    logger.info(`Student ${req.user.email} enrolled in ${course.title}`);
    res.status(201).json({ success: true, enrollment });
  } catch (error) { next(error); }
};

exports.getMyEnrollments = async (req, res, next) => {
  try {
    const { status, sort = '-createdAt' } = req.query;
    const query = { student: req.user.id };
    if (status) query.status = status;

    const enrollments = await Enrollment.find(query)
      .populate({ path: 'course', populate: { path: 'teacher', select: 'name avatar' } })
      .sort(sort);

    res.status(200).json({ success: true, count: enrollments.length, enrollments });
  } catch (error) { next(error); }
};

exports.getEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate({ path: 'course', populate: { path: 'teacher', select: 'name avatar bio' } });
    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    if (enrollment.student.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized', 403));
    }
    res.status(200).json({ success: true, enrollment });
  } catch (error) { next(error); }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    if (enrollment.student.toString() !== req.user.id) return next(new AppError('Not authorized', 403));

    const { contentId, moduleId } = req.body;
    const course = await Course.findById(enrollment.course);

    if (contentId && !enrollment.completedContent.find(c => c.contentId.toString() === contentId)) {
      enrollment.completedContent.push({ contentId });
    }

    if (moduleId) {
      const mod = course.modules.id(moduleId);
      if (mod) {
        const moduleContentIds = mod.content.map(c => c._id.toString());
        const completedIds = enrollment.completedContent.map(c => c.contentId.toString());
        const allDone = moduleContentIds.every(id => completedIds.includes(id));
        if (allDone && !enrollment.completedModules.find(m => m.moduleId.toString() === moduleId)) {
          enrollment.completedModules.push({ moduleId });
          // Notify teacher
          await Notification.create({
            user: course.teacher, type: 'module_completed', title: 'Module Completed',
            message: `${req.user.name} completed "${mod.title}" in "${course.title}"`,
            data: { courseId: course._id, moduleId },
          });
          const io = req.app.get('io');
          if (io) io.to(`teacher_${course.teacher}`).emit('module_completed', { course: course.title, student: req.user.name, module: mod.title });
        }
      }
    }

    // Calculate overall progress
    const totalContent = course.modules.reduce((sum, m) => sum + m.content.length, 0);
    enrollment.calculateProgress(totalContent);
    enrollment.lastAccessedAt = new Date();

    if (enrollment.status === 'completed') {
      await Notification.create({
        user: course.teacher, type: 'course_completed', title: 'Course Completed!',
        message: `${req.user.name} completed "${course.title}"`,
        data: { courseId: course._id, studentId: req.user.id },
      });
      const badge = await Badge.findOne({ 'criteria.type': 'course_completed' });
      if (badge) {
        const user = await User.findById(req.user.id);
        if (!user.badges.find(b => b.badge.toString() === badge._id.toString())) {
          user.badges.push({ badge: badge._id });
          await user.save({ validateBeforeSave: false });
        }
      }
    }

    await enrollment.save();
    res.status(200).json({ success: true, enrollment });
  } catch (error) { next(error); }
};

exports.submitExercise = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    if (enrollment.student.toString() !== req.user.id) return next(new AppError('Not authorized', 403));

    const { exerciseId, answers } = req.body;
    const course = await Course.findById(enrollment.course);

    let exercise = null;
    for (const mod of course.modules) {
      for (const content of mod.content) {
        const ex = content.exercises.id(exerciseId);
        if (ex) { exercise = ex; break; }
      }
      if (exercise) break;
    }

    if (!exercise) return next(new AppError('Exercise not found', 404));

    let score = 0;
    const maxScore = exercise.points;
    if (exercise.type === 'multiple-choice') {
      if (answers[0] === exercise.correctAnswer) score = maxScore;
    } else {
      if (answers[0]?.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim()) score = maxScore;
    }

    const existingIdx = enrollment.exerciseScores.findIndex(s => s.exerciseId.toString() === exerciseId);
    if (existingIdx > -1) {
      enrollment.exerciseScores[existingIdx] = { exerciseId, score, maxScore, answers };
    } else {
      enrollment.exerciseScores.push({ exerciseId, score, maxScore, answers });
    }

    await enrollment.save();
    res.status(200).json({ success: true, score, maxScore, enrollment });
  } catch (error) { next(error); }
};

exports.getCourseStudents = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return next(new AppError('Course not found', 404));
    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized', 403));
    }

    const { status, sort = '-createdAt' } = req.query;
    const query = { course: course._id };
    if (status) query.status = status;

    const enrollments = await Enrollment.find(query)
      .populate('student', 'name email avatar').sort(sort);

    res.status(200).json({ success: true, count: enrollments.length, enrollments });
  } catch (error) { next(error); }
};

const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const setupSocket = (io) => {
  // Authentication middleware for Socket.io
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.userId} (${socket.userRole})`);

    // Join role-based rooms
    if (socket.userRole === 'teacher') {
      socket.join(`teacher_${socket.userId}`);
    }
    socket.join(`user_${socket.userId}`);

    // Join course rooms (for real-time updates)
    socket.on('join_course', (courseId) => {
      socket.join(`course_${courseId}`);
      logger.debug(`User ${socket.userId} joined course room: ${courseId}`);
    });

    socket.on('leave_course', (courseId) => {
      socket.leave(`course_${courseId}`);
    });

    // Handle progress updates broadcast
    socket.on('progress_update', (data) => {
      // Broadcast to the teacher room
      if (data.teacherId) {
        io.to(`teacher_${data.teacherId}`).emit('student_progress', {
          studentId: socket.userId,
          courseId: data.courseId,
          progress: data.progress,
          moduleName: data.moduleName,
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.userId}`);
    });
  });

  return io;
};

module.exports = setupSocket;

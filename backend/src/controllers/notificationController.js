const Notification = require('../models/Notification');
const { AppError } = require('../middleware/error');

exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unread } = req.query;
    const query = { user: req.user.id };
    if (unread === 'true') query.read = false;

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });
    const notifications = await Notification.find(query)
      .sort('-createdAt').skip((page - 1) * limit).limit(parseInt(limit));

    res.status(200).json({ success: true, count: notifications.length, total, unreadCount, totalPages: Math.ceil(total / limit), notifications });
  } catch (error) { next(error); }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return next(new AppError('Notification not found', 404));
    if (notification.user.toString() !== req.user.id) return next(new AppError('Not authorized', 403));
    notification.read = true;
    notification.readAt = new Date();
    await notification.save();
    res.status(200).json({ success: true, notification });
  } catch (error) { next(error); }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, read: false }, { read: true, readAt: new Date() });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) { next(error); }
};

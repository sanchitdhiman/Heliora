const express = require('express');
const router = express.Router();
const { getPresignedUrl, getDownloadUrl, deleteFile } = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/presigned-url', authorize('teacher', 'admin'), getPresignedUrl);
router.post('/download-url', getDownloadUrl);
router.delete('/file', authorize('teacher', 'admin'), deleteFile);

module.exports = router;

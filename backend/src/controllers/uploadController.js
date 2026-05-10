const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3Client = require('../config/s3');
const { AppError } = require('../middleware/error');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const logger = require('../utils/logger');

const ALLOWED_FILE_TYPES = {
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
};
const MAX_FILE_SIZES = { video: 100 * 1024 * 1024, document: 10 * 1024 * 1024, image: 5 * 1024 * 1024 };

exports.getPresignedUrl = async (req, res, next) => {
  try {
    const { fileName, fileType, contentType } = req.body;
    if (!fileName || !fileType || !contentType) return next(new AppError('fileName, fileType, and contentType are required', 400));
    const allowed = ALLOWED_FILE_TYPES[fileType];
    if (!allowed || !allowed.includes(contentType)) return next(new AppError(`File type ${contentType} is not allowed for ${fileType}`, 400));

    const ext = path.extname(fileName);
    const key = `${fileType}s/${req.user.id}/${uuidv4()}${ext}`;
    const command = new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, ContentType: contentType });
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    const fileUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    res.status(200).json({ success: true, uploadUrl, fileUrl, key });
  } catch (error) { next(error); }
};

exports.getDownloadUrl = async (req, res, next) => {
  try {
    const { key } = req.body;
    if (!key) return next(new AppError('File key is required', 400));
    const command = new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key });
    const downloadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    res.status(200).json({ success: true, downloadUrl });
  } catch (error) { next(error); }
};

exports.deleteFile = async (req, res, next) => {
  try {
    const { key } = req.body;
    if (!key) return next(new AppError('File key is required', 400));
    const command = new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key });
    await s3Client.send(command);
    logger.info(`File deleted from S3: ${key}`);
    res.status(200).json({ success: true, message: 'File deleted successfully' });
  } catch (error) { next(error); }
};

const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { authenticate, authorize } = require('../middleware/auth');
const { AppError, sendSuccess } = require('../utils/apiResponse');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400));
    }
    cb(null, true);
  }
});

router.post('/', authenticate, authorize('organizer', 'admin', 'student'), upload.single('image'), (req, res) => {
  if (!req.file) {
    throw new AppError('No image file uploaded.', 400);
  }
  const url = `/uploads/${req.file.filename}`;
  sendSuccess(res, {
    statusCode: 201,
    message: 'Image uploaded successfully.',
    data: { url }
  });
});

module.exports = router;

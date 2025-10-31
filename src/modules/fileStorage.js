// src/modules/fileStorage.js
const multer = require("multer");
const path = require("path");

// Максимальний розмір файлу 5 МБ
const MAX_SIZE = 5 * 1024 * 1024;

// Дозволені типи
const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(new Error("Непідтримуваний тип файлу"));
  }
  cb(null, true);
};

const uploadSingle = (fieldName) =>
  multer({
    storage,
    limits: { fileSize: MAX_SIZE },
    fileFilter,
  }).single(fieldName);

module.exports = { uploadSingle };

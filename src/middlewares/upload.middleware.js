const multer = require("multer");
const ApiError = require("../utils/ApiError");

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB max for video/image uploads
  },
  fileFilter: (req, file, cb) => {
    if (
      ALLOWED_IMAGE_TYPES.has(file.mimetype) ||
      ALLOWED_VIDEO_TYPES.has(file.mimetype)
    ) {
      return cb(null, true);
    }

    return cb(
      new ApiError(
        400,
        "Unsupported file type. Allowed: JPG, PNG, WebP, GIF, MP4, WebM, MOV."
      )
    );
  },
});

module.exports = {
  uploadSingleMedia: upload.single("media"),
};

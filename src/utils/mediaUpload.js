const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  cloudinary,
  isCloudinaryConfigured,
  cloudinaryFolder,
} = require("../config/cloudinary");
const ApiError = require("./ApiError");

const LOCAL_UPLOAD_DIR = path.resolve(__dirname, "../../uploads");

function ensureLocalUploadDir() {
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
}

function uploadBufferToCloudinary(buffer, { resourceType, folder }) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          return reject(
            new ApiError(502, `Cloudinary upload failed: ${error.message}`)
          );
        }
        return resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function uploadMediaFile(file, req) {
  if (!file || !file.buffer) {
    throw new ApiError(400, "No media file uploaded.");
  }

  const isVideo = file.mimetype.startsWith("video/");
  const isImage = file.mimetype.startsWith("image/");

  if (!isVideo && !isImage) {
    throw new ApiError(400, "Only image and video files are supported.");
  }

  const mediaType = isVideo ? "video" : "image";

  if (isCloudinaryConfigured) {
    const result = await uploadBufferToCloudinary(file.buffer, {
      resourceType: mediaType,
      folder: `${cloudinaryFolder}/gallery`,
    });

    const thumbnailUrl = isVideo
      ? result.secure_url.replace(/\.[^.]+$/, ".jpg")
      : result.secure_url;

    return {
      mediaType,
      platform: "cloudinary",
      mediaUrl: result.secure_url,
      thumbnailUrl,
      cloudinaryPublicId: result.public_id,
    };
  }

  // Local disk fallback when Cloudinary credentials are not set in development
  ensureLocalUploadDir();
  const ext = path.extname(file.originalname || "").toLowerCase() || (isVideo ? ".mp4" : ".jpg");
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);

  await fs.promises.writeFile(fullPath, file.buffer);

  const protocol = req.protocol || "http";
  const host = req.get("host") || "localhost:5000";
  const publicUrl = `${protocol}://${host}/uploads/${filename}`;

  return {
    mediaType,
    platform: "local",
    mediaUrl: publicUrl,
    thumbnailUrl: isImage ? publicUrl : "",
    cloudinaryPublicId: "",
  };
}

async function deleteUploadedMedia(item) {
  if (!item) return;

  if (item.platform === "cloudinary" && item.cloudinaryPublicId && isCloudinaryConfigured) {
    try {
      await cloudinary.uploader.destroy(item.cloudinaryPublicId, {
        resource_type: item.mediaType === "video" ? "video" : "image",
      });
    } catch (err) {
      console.warn("[Media] Cloudinary cleanup warning:", err.message);
    }
    return;
  }

  if (item.platform === "local" && item.mediaUrl) {
    try {
      const parsed = new URL(item.mediaUrl);
      const basename = path.basename(parsed.pathname);
      const localPath = path.join(LOCAL_UPLOAD_DIR, basename);
      if (fs.existsSync(localPath)) {
        await fs.promises.unlink(localPath);
      }
    } catch (err) {
      console.warn("[Media] Local file cleanup warning:", err.message);
    }
  }
}

module.exports = {
  uploadMediaFile,
  deleteUploadedMedia,
  LOCAL_UPLOAD_DIR,
};

const GalleryItem = require("./gallery.model");
const ApiError = require("../../utils/ApiError");
const { parseVideoUrl } = require("../../utils/videoUrlParser");
const { uploadMediaFile, deleteUploadedMedia } = require("../../utils/mediaUpload");

function normalizeBoolean(value, fallback = true) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  return String(value).toLowerCase() === "true";
}

function validateHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || "").trim());
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }
    return parsed.toString();
  } catch {
    throw new ApiError(400, "Please provide a valid HTTP(S) media URL.");
  }
}

async function listGalleryItems({ includeUnpublished = false, mediaType } = {}) {
  const filter = includeUnpublished ? {} : { isPublished: true };
  if (mediaType && ["image", "video"].includes(mediaType)) {
    filter.mediaType = mediaType;
  }

  return GalleryItem.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
}

async function createGalleryItem({ body = {}, file = null, req }) {
  const title = String(body.title || "").trim();
  if (!title) {
    throw new ApiError(400, "Gallery item title is required.");
  }

  const caption = String(body.caption || "").trim();
  const tag = String(body.tag || "Highlight").trim() || "Highlight";
  const count = await GalleryItem.countDocuments();
  const displayOrder =
    body.displayOrder !== undefined && body.displayOrder !== ""
      ? Number(body.displayOrder)
      : count + 1;
  const isPublished = normalizeBoolean(body.isPublished, true);

  let mediaData;

  if (file) {
    const uploaded = await uploadMediaFile(file, req);
    mediaData = {
      mediaType: uploaded.mediaType,
      sourceType: "upload",
      mediaUrl: uploaded.mediaUrl,
      embedUrl: "",
      thumbnailUrl: uploaded.thumbnailUrl,
      platform: uploaded.platform,
      cloudinaryPublicId: uploaded.cloudinaryPublicId,
    };
  } else if (body.externalUrl && String(body.externalUrl).trim() !== "") {
    const requestedType = String(body.mediaType || "video").toLowerCase();

    if (requestedType === "image") {
      const cleanImageUrl = validateHttpUrl(body.externalUrl);
      mediaData = {
        mediaType: "image",
        sourceType: "external",
        mediaUrl: cleanImageUrl,
        embedUrl: "",
        thumbnailUrl: cleanImageUrl,
        platform: "external",
        cloudinaryPublicId: "",
      };
    } else {
      const parsedVideo = parseVideoUrl(body.externalUrl);
      mediaData = {
        mediaType: "video",
        sourceType: "external",
        mediaUrl: parsedVideo.sourceUrl,
        embedUrl: parsedVideo.embedUrl,
        thumbnailUrl:
          String(body.thumbnailUrl || "").trim() || parsedVideo.thumbnailUrl,
        platform: parsedVideo.platform,
        cloudinaryPublicId: "",
      };
    }
  } else {
    throw new ApiError(
      400,
      "Please upload an image/video file or provide a YouTube/Facebook video link."
    );
  }

  const created = await GalleryItem.create({
    title,
    caption,
    tag,
    displayOrder,
    isPublished,
    ...mediaData,
  });

  return created.toObject();
}

async function updateGalleryItem(id, { body = {}, file = null, req }) {
  const item = await GalleryItem.findById(id);
  if (!item) {
    throw new ApiError(404, "Gallery item not found.");
  }

  const previousMedia = {
    platform: item.platform,
    mediaType: item.mediaType,
    mediaUrl: item.mediaUrl,
    cloudinaryPublicId: item.cloudinaryPublicId,
  };

  if (body.title !== undefined) {
    const val = String(body.title).trim();
    if (!val) throw new ApiError(400, "Title cannot be empty.");
    item.title = val;
  }

  if (body.caption !== undefined) {
    item.caption = String(body.caption).trim();
  }

  if (body.tag !== undefined) {
    item.tag = String(body.tag).trim() || "Highlight";
  }

  if (body.displayOrder !== undefined && body.displayOrder !== "") {
    item.displayOrder = Number(body.displayOrder) || 0;
  }

  if (body.isPublished !== undefined) {
    item.isPublished = normalizeBoolean(body.isPublished, item.isPublished);
  }

  let replacedMedia = false;

  if (file) {
    const uploaded = await uploadMediaFile(file, req);
    item.mediaType = uploaded.mediaType;
    item.sourceType = "upload";
    item.mediaUrl = uploaded.mediaUrl;
    item.embedUrl = "";
    item.thumbnailUrl = uploaded.thumbnailUrl;
    item.platform = uploaded.platform;
    item.cloudinaryPublicId = uploaded.cloudinaryPublicId;
    replacedMedia = true;
  } else if (body.externalUrl && String(body.externalUrl).trim() !== "") {
    const requestedType = String(body.mediaType || "video").toLowerCase();
    if (requestedType === "image") {
      const cleanImageUrl = validateHttpUrl(body.externalUrl);
      item.mediaType = "image";
      item.sourceType = "external";
      item.mediaUrl = cleanImageUrl;
      item.embedUrl = "";
      item.thumbnailUrl = cleanImageUrl;
      item.platform = "external";
      item.cloudinaryPublicId = "";
    } else {
      const parsedVideo = parseVideoUrl(body.externalUrl);
      item.mediaType = "video";
      item.sourceType = "external";
      item.mediaUrl = parsedVideo.sourceUrl;
      item.embedUrl = parsedVideo.embedUrl;
      item.thumbnailUrl =
        String(body.thumbnailUrl || "").trim() || parsedVideo.thumbnailUrl;
      item.platform = parsedVideo.platform;
      item.cloudinaryPublicId = "";
    }
    replacedMedia = true;
  }

  await item.save();

  if (replacedMedia) {
    await deleteUploadedMedia(previousMedia);
  }

  return item.toObject();
}

async function deleteGalleryItem(id) {
  const item = await GalleryItem.findByIdAndDelete(id).lean();
  if (!item) {
    throw new ApiError(404, "Gallery item not found.");
  }

  await deleteUploadedMedia(item);
  return { id };
}

module.exports = {
  listGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};

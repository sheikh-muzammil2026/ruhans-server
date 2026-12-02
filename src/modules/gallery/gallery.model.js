const mongoose = require("mongoose");

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      default: "",
      trim: true,
    },
    tag: {
      type: String,
      default: "Highlight",
      trim: true,
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      required: true,
    },
    sourceType: {
      type: String,
      enum: ["upload", "external"],
      required: true,
    },
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
    },
    embedUrl: {
      type: String,
      default: "",
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: "",
      trim: true,
    },
    platform: {
      type: String,
      enum: ["cloudinary", "local", "youtube", "facebook", "external"],
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      default: "",
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "gallery_items",
  }
);

galleryItemSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });

module.exports =
  mongoose.models.GalleryItem ||
  mongoose.model("GalleryItem", galleryItemSchema);

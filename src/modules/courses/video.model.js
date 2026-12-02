const mongoose = require("mongoose");

const courseVideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseCategory",
      required: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      enum: ["youtube", "facebook"],
      required: true,
    },
    videoId: {
      type: String,
      default: "",
      trim: true,
    },
    embedUrl: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: "",
      trim: true,
    },
    durationLabel: {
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
    collection: "course_videos",
  }
);

courseVideoSchema.index({ categoryId: 1, displayOrder: 1 });
courseVideoSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });

module.exports =
  mongoose.models.CourseVideo ||
  mongoose.model("CourseVideo", courseVideoSchema);

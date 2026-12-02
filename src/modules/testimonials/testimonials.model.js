const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    courseOrScoreTag: {
      type: String,
      required: true,
      trim: true,
    },
    comment: {
      type: String,
      required: true,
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
    collection: "testimonials",
  }
);

testimonialSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });

module.exports =
  mongoose.models.Testimonial ||
  mongoose.model("Testimonial", testimonialSchema);

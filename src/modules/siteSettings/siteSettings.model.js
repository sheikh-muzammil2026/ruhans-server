const mongoose = require("mongoose");

const statItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    sublabel: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      required: true,
      default: "homepage",
    },
    hero: {
      badgeText: {
        type: String,
        default: "IELTS & Spoken English · Taught in Clear Bengali",
        trim: true,
      },
      heading: {
        type: String,
        default: "Structured IELTS Band 6.5+ & Spoken English With Mehedi Alam Ruhan",
        trim: true,
      },
      subheading: {
        type: String,
        default:
          "Step-by-step Writing, Speaking, Reading, Listening, and practical Spoken English lessons explained clearly in Bengali for Bangladeshi learners.",
        trim: true,
      },
      instructorName: {
        type: String,
        default: "Mehedi Alam Ruhan",
        trim: true,
      },
      instructorRole: {
        type: String,
        default: "Founder & Lead IELTS Instructor",
        trim: true,
      },
      primaryCtaLabel: {
        type: String,
        default: "Watch Free Classes",
        trim: true,
      },
      primaryCtaHref: {
        type: String,
        default: "#courses",
        trim: true,
      },
      secondaryCtaLabel: {
        type: String,
        default: "Enroll via WhatsApp",
        trim: true,
      },
      secondaryCtaHref: {
        type: String,
        default: "https://wa.me/8801617225386",
        trim: true,
      },
      trustHighlights: {
        type: [String],
        default: [
          "Bengali-to-English step-by-step guidance",
          "Practical IELTS Writing & Speaking templates",
          "Direct feedback from Mehedi Alam Ruhan",
        ],
      },
      introVideoUrl: { type: String, default: "", trim: true },
      introVideoId: { type: String, default: "", trim: true },
      introVideoEmbedUrl: { type: String, default: "", trim: true },
      introVideoThumbnail: { type: String, default: "", trim: true },
    },
    stats: {
      type: [statItemSchema],
      default: [
        {
          label: "Band 6.5+ Achievers",
          value: "450+",
          sublabel: "Verified IELTS scores",
          order: 1,
        },
        {
          label: "Active Students",
          value: "2,800+",
          sublabel: "Across Bangladesh & abroad",
          order: 2,
        },
        {
          label: "Video Lessons",
          value: "180+",
          sublabel: "IELTS & Spoken modules",
          order: 3,
        },
        {
          label: "Live Batches Completed",
          value: "45+",
          sublabel: "Small-group coaching",
          order: 4,
        },
      ],
    },
  },
  {
    timestamps: true,
    collection: "site_settings",
  }
);

module.exports =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);

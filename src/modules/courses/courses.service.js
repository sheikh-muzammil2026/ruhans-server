const CourseCategory = require("./category.model");
const CourseVideo = require("./video.model");
const slugify = require("../../utils/slugify");
const { parseVideoUrl } = require("../../utils/videoUrlParser");
const ApiError = require("../../utils/ApiError");

const DEFAULT_CATEGORIES = [
  {
    name: "IELTS Writing",
    slug: "ielts-writing",
    description: "Task 1 & Task 2 structures, coherence, and band 6.5+ model answers.",
    displayOrder: 1,
  },
  {
    name: "IELTS Speaking",
    slug: "ielts-speaking",
    description: "Cue card framing, fluency drills, and natural follow-up answers.",
    displayOrder: 2,
  },
  {
    name: "Spoken English",
    slug: "spoken-english",
    description: "Everyday spoken confidence taught clearly from Bengali to English.",
    displayOrder: 3,
  },
  {
    name: "Academic Grammar",
    slug: "academic-grammar",
    description: "Sentence variety, tense accuracy, and error correction for IELTS.",
    displayOrder: 4,
  },
];

async function ensureDefaultCategories() {
  const count = await CourseCategory.countDocuments();
  if (count > 0) return;
  await CourseCategory.insertMany(DEFAULT_CATEGORIES);
  console.log("[Seed] Created default course_categories.");
}

async function listCategories({ includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  return CourseCategory.find(filter)
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
}

async function createCategory(payload) {
  const name = String(payload.name || "").trim();
  if (!name) {
    throw new ApiError(400, "Category name is required.");
  }

  const slug = slugify(payload.slug || name);
  if (!slug) {
    throw new ApiError(400, "Could not generate a valid slug for this category.");
  }

  const existing = await CourseCategory.findOne({ slug }).lean();
  if (existing) {
    throw new ApiError(409, `Category "${name}" already exists.`);
  }

  const count = await CourseCategory.countDocuments();
  const category = await CourseCategory.create({
    name,
    slug,
    description: String(payload.description || "").trim(),
    displayOrder:
      payload.displayOrder !== undefined ? Number(payload.displayOrder) : count + 1,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });

  return category.toObject();
}

async function updateCategory(id, payload) {
  const category = await CourseCategory.findById(id);
  if (!category) {
    throw new ApiError(404, "Course category not found.");
  }

  if (payload.name !== undefined) {
    const name = String(payload.name).trim();
    if (!name) throw new ApiError(400, "Category name cannot be empty.");
    category.name = name;
    if (payload.slug === undefined) {
      category.slug = slugify(name);
    }
  }

  if (payload.slug !== undefined) {
    const nextSlug = slugify(payload.slug);
    if (!nextSlug) throw new ApiError(400, "Invalid category slug.");
    category.slug = nextSlug;
  }

  if (payload.description !== undefined) {
    category.description = String(payload.description).trim();
  }

  if (payload.displayOrder !== undefined) {
    category.displayOrder = Number(payload.displayOrder) || 0;
  }

  if (payload.isActive !== undefined) {
    category.isActive = Boolean(payload.isActive);
  }

  await category.save();
  return category.toObject();
}

async function deleteCategory(id) {
  const category = await CourseCategory.findById(id);
  if (!category) {
    throw new ApiError(404, "Course category not found.");
  }

  const linkedVideos = await CourseVideo.countDocuments({ categoryId: id });
  if (linkedVideos > 0) {
    throw new ApiError(
      400,
      `Cannot delete "${category.name}" while ${linkedVideos} video(s) belong to it. Move or delete those videos first.`
    );
  }

  await category.deleteOne();
  return { id };
}

async function listVideos({ categorySlug, categoryId, includeUnpublished = false } = {}) {
  const filter = includeUnpublished ? {} : { isPublished: true };

  if (categoryId) {
    filter.categoryId = categoryId;
  } else if (categorySlug && categorySlug !== "all") {
    const cat = await CourseCategory.findOne({ slug: categorySlug }).lean();
    if (!cat) {
      return [];
    }
    filter.categoryId = cat._id;
  }

  const videos = await CourseVideo.find(filter)
    .populate("categoryId", "name slug")
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  return videos.map((video) => ({
    ...video,
    category: video.categoryId
      ? {
          _id: video.categoryId._id,
          name: video.categoryId.name,
          slug: video.categoryId.slug,
        }
      : null,
    categoryId: video.categoryId ? video.categoryId._id : video.categoryId,
  }));
}

async function getPublicCoursesCatalog({ categorySlug } = {}) {
  const [categories, videos] = await Promise.all([
    listCategories({ includeInactive: false }),
    listVideos({ categorySlug, includeUnpublished: false }),
  ]);

  return { categories, videos };
}

async function createVideo(payload) {
  const title = String(payload.title || "").trim();
  if (!title) {
    throw new ApiError(400, "Video title is required.");
  }

  const category = await CourseCategory.findById(payload.categoryId).lean();
  if (!category) {
    throw new ApiError(404, "Selected course category does not exist.");
  }

  const parsed = parseVideoUrl(payload.sourceUrl);
  const count = await CourseVideo.countDocuments({ categoryId: category._id });

  const video = await CourseVideo.create({
    title,
    categoryId: category._id,
    description: String(payload.description || "").trim(),
    sourceUrl: parsed.sourceUrl,
    platform: parsed.platform,
    videoId: parsed.videoId,
    embedUrl: parsed.embedUrl,
    thumbnailUrl: String(payload.thumbnailUrl || "").trim() || parsed.thumbnailUrl,
    durationLabel: String(payload.durationLabel || "").trim(),
    displayOrder:
      payload.displayOrder !== undefined ? Number(payload.displayOrder) : count + 1,
    isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
  });

  const populated = await CourseVideo.findById(video._id)
    .populate("categoryId", "name slug")
    .lean();

  return {
    ...populated,
    category: populated.categoryId
      ? {
          _id: populated.categoryId._id,
          name: populated.categoryId.name,
          slug: populated.categoryId.slug,
        }
      : null,
    categoryId: populated.categoryId ? populated.categoryId._id : populated.categoryId,
  };
}

async function updateVideo(id, payload) {
  const video = await CourseVideo.findById(id);
  if (!video) {
    throw new ApiError(404, "Course video not found.");
  }

  if (payload.title !== undefined) {
    const title = String(payload.title).trim();
    if (!title) throw new ApiError(400, "Video title cannot be empty.");
    video.title = title;
  }

  if (payload.categoryId !== undefined) {
    const category = await CourseCategory.findById(payload.categoryId).lean();
    if (!category) {
      throw new ApiError(404, "Selected course category does not exist.");
    }
    video.categoryId = category._id;
  }

  if (payload.description !== undefined) {
    video.description = String(payload.description).trim();
  }

  if (payload.sourceUrl !== undefined && String(payload.sourceUrl).trim() !== "") {
    const parsed = parseVideoUrl(payload.sourceUrl);
    video.sourceUrl = parsed.sourceUrl;
    video.platform = parsed.platform;
    video.videoId = parsed.videoId;
    video.embedUrl = parsed.embedUrl;
    if (payload.thumbnailUrl === undefined) {
      video.thumbnailUrl = parsed.thumbnailUrl;
    }
  }

  if (payload.thumbnailUrl !== undefined) {
    video.thumbnailUrl = String(payload.thumbnailUrl).trim();
  }

  if (payload.durationLabel !== undefined) {
    video.durationLabel = String(payload.durationLabel).trim();
  }

  if (payload.displayOrder !== undefined) {
    video.displayOrder = Number(payload.displayOrder) || 0;
  }

  if (payload.isPublished !== undefined) {
    video.isPublished = Boolean(payload.isPublished);
  }

  await video.save();

  const populated = await CourseVideo.findById(video._id)
    .populate("categoryId", "name slug")
    .lean();

  return {
    ...populated,
    category: populated.categoryId
      ? {
          _id: populated.categoryId._id,
          name: populated.categoryId.name,
          slug: populated.categoryId.slug,
        }
      : null,
    categoryId: populated.categoryId ? populated.categoryId._id : populated.categoryId,
  };
}

async function deleteVideo(id) {
  const video = await CourseVideo.findByIdAndDelete(id);
  if (!video) {
    throw new ApiError(404, "Course video not found.");
  }
  return { id };
}

module.exports = {
  ensureDefaultCategories,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listVideos,
  getPublicCoursesCatalog,
  createVideo,
  updateVideo,
  deleteVideo,
};

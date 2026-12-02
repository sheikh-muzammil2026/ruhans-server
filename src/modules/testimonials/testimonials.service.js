const Testimonial = require("./testimonials.model");
const ApiError = require("../../utils/ApiError");

async function listTestimonials({ includeUnpublished = false } = {}) {
  const filter = includeUnpublished ? {} : { isPublished: true };
  return Testimonial.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
}

async function createTestimonial(payload) {
  const studentName = String(payload.studentName || "").trim();
  const courseOrScoreTag = String(payload.courseOrScoreTag || "").trim();
  const comment = String(payload.comment || "").trim();

  if (!studentName || !courseOrScoreTag || !comment) {
    throw new ApiError(
      400,
      "Student name, course/score tag, and review comment are required."
    );
  }

  const count = await Testimonial.countDocuments();
  const item = await Testimonial.create({
    studentName,
    courseOrScoreTag,
    comment,
    displayOrder:
      payload.displayOrder !== undefined ? Number(payload.displayOrder) : count + 1,
    isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
  });

  return item.toObject();
}

async function updateTestimonial(id, payload) {
  const item = await Testimonial.findById(id);
  if (!item) {
    throw new ApiError(404, "Testimonial not found.");
  }

  if (payload.studentName !== undefined) {
    const val = String(payload.studentName).trim();
    if (!val) throw new ApiError(400, "Student name cannot be empty.");
    item.studentName = val;
  }

  if (payload.courseOrScoreTag !== undefined) {
    const val = String(payload.courseOrScoreTag).trim();
    if (!val) throw new ApiError(400, "Course/score tag cannot be empty.");
    item.courseOrScoreTag = val;
  }

  if (payload.comment !== undefined) {
    const val = String(payload.comment).trim();
    if (!val) throw new ApiError(400, "Review comment cannot be empty.");
    item.comment = val;
  }

  if (payload.displayOrder !== undefined) {
    item.displayOrder = Number(payload.displayOrder) || 0;
  }

  if (payload.isPublished !== undefined) {
    item.isPublished = Boolean(payload.isPublished);
  }

  await item.save();
  return item.toObject();
}

async function reorderTestimonials(orderedIds = []) {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new ApiError(400, "orderedIds must be a non-empty array of testimonial IDs.");
  }

  const bulkOps = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { displayOrder: index + 1 } },
    },
  }));

  await Testimonial.bulkWrite(bulkOps);
  return listTestimonials({ includeUnpublished: true });
}

async function deleteTestimonial(id) {
  const deleted = await Testimonial.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Testimonial not found.");
  }
  return { id };
}

module.exports = {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  reorderTestimonials,
  deleteTestimonial,
};

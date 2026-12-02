const { sendResponse } = require("../../utils/ApiResponse");
const coursesService = require("./courses.service");

async function getPublicCourses(req, res) {
  const data = await coursesService.getPublicCoursesCatalog({
    categorySlug: req.query.category,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Courses loaded successfully.",
    data,
  });
}

async function getAdminCoursesData(req, res) {
  const [categories, videos] = await Promise.all([
    coursesService.listCategories({ includeInactive: true }),
    coursesService.listVideos({ includeUnpublished: true }),
  ]);

  return sendResponse(res, {
    statusCode: 200,
    message: "Admin courses catalog loaded.",
    data: { categories, videos },
  });
}

async function createCategory(req, res) {
  const category = await coursesService.createCategory(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: "Course category created.",
    data: category,
  });
}

async function updateCategory(req, res) {
  const category = await coursesService.updateCategory(req.params.id, req.body);
  return sendResponse(res, {
    statusCode: 200,
    message: "Course category updated.",
    data: category,
  });
}

async function deleteCategory(req, res) {
  const result = await coursesService.deleteCategory(req.params.id);
  return sendResponse(res, {
    statusCode: 200,
    message: "Course category deleted.",
    data: result,
  });
}

async function createVideo(req, res) {
  const video = await coursesService.createVideo(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: "Course video added successfully.",
    data: video,
  });
}

async function updateVideo(req, res) {
  const video = await coursesService.updateVideo(req.params.id, req.body);
  return sendResponse(res, {
    statusCode: 200,
    message: "Course video updated successfully.",
    data: video,
  });
}

async function deleteVideo(req, res) {
  const result = await coursesService.deleteVideo(req.params.id);
  return sendResponse(res, {
    statusCode: 200,
    message: "Course video deleted.",
    data: result,
  });
}

module.exports = {
  getPublicCourses,
  getAdminCoursesData,
  createCategory,
  updateCategory,
  deleteCategory,
  createVideo,
  updateVideo,
  deleteVideo,
};

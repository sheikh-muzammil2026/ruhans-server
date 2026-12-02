const express = require("express");
const coursesController = require("./courses.controller");
const { authenticateAdmin, requireRole } = require("../../middlewares/auth.middleware");
const {
  validateObjectId,
  requireFields,
} = require("../../middlewares/validate.middleware");

const router = express.Router();
const adminGuard = [authenticateAdmin, requireRole("admin")];

// Public courses catalog (categories + published videos)
router.get("/courses", coursesController.getPublicCourses);

// Admin overview for categories + videos
router.get("/admin/courses", ...adminGuard, coursesController.getAdminCoursesData);

// Admin category CRUD
router.post(
  "/admin/course-categories",
  ...adminGuard,
  requireFields(["name"]),
  coursesController.createCategory
);
router.put(
  "/admin/course-categories/:id",
  ...adminGuard,
  validateObjectId("id"),
  coursesController.updateCategory
);
router.delete(
  "/admin/course-categories/:id",
  ...adminGuard,
  validateObjectId("id"),
  coursesController.deleteCategory
);

// Admin video CRUD
router.post(
  "/admin/course-videos",
  ...adminGuard,
  requireFields(["title", "categoryId", "sourceUrl"]),
  coursesController.createVideo
);
router.put(
  "/admin/course-videos/:id",
  ...adminGuard,
  validateObjectId("id"),
  coursesController.updateVideo
);
router.delete(
  "/admin/course-videos/:id",
  ...adminGuard,
  validateObjectId("id"),
  coursesController.deleteVideo
);

module.exports = router;

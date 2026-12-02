const express = require("express");
const testimonialsController = require("./testimonials.controller");
const { authenticateAdmin, requireRole } = require("../../middlewares/auth.middleware");
const {
  validateObjectId,
  requireFields,
} = require("../../middlewares/validate.middleware");

const router = express.Router();
const adminGuard = [authenticateAdmin, requireRole("admin")];

router.get("/testimonials", testimonialsController.getPublicTestimonials);

router.get("/admin/testimonials", ...adminGuard, testimonialsController.getAdminTestimonials);
router.post(
  "/admin/testimonials",
  ...adminGuard,
  requireFields(["studentName", "courseOrScoreTag", "comment"]),
  testimonialsController.createTestimonial
);
router.patch(
  "/admin/testimonials/reorder",
  ...adminGuard,
  testimonialsController.reorderTestimonials
);
router.put(
  "/admin/testimonials/:id",
  ...adminGuard,
  validateObjectId("id"),
  testimonialsController.updateTestimonial
);
router.delete(
  "/admin/testimonials/:id",
  ...adminGuard,
  validateObjectId("id"),
  testimonialsController.deleteTestimonial
);

module.exports = router;

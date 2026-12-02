const express = require("express");
const galleryController = require("./gallery.controller");
const { authenticateAdmin, requireRole } = require("../../middlewares/auth.middleware");
const { uploadSingleMedia } = require("../../middlewares/upload.middleware");
const { validateObjectId } = require("../../middlewares/validate.middleware");

const router = express.Router();
const adminGuard = [authenticateAdmin, requireRole("admin")];

router.get("/gallery", galleryController.getPublicGallery);

router.get("/admin/gallery", ...adminGuard, galleryController.getAdminGallery);
router.post(
  "/admin/gallery",
  ...adminGuard,
  uploadSingleMedia,
  galleryController.createGalleryItem
);
router.put(
  "/admin/gallery/:id",
  ...adminGuard,
  validateObjectId("id"),
  uploadSingleMedia,
  galleryController.updateGalleryItem
);
router.delete(
  "/admin/gallery/:id",
  ...adminGuard,
  validateObjectId("id"),
  galleryController.deleteGalleryItem
);

module.exports = router;

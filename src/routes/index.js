const express = require("express");
const authRoutes = require("../modules/auth/auth.route");
const siteSettingsRoutes = require("../modules/siteSettings/siteSettings.route");
const coursesRoutes = require("../modules/courses/courses.route");
const testimonialsRoutes = require("../modules/testimonials/testimonials.route");
const galleryRoutes = require("../modules/gallery/gallery.route");
const publicHomeRoutes = require("../modules/publicHome/publicHome.route");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ruhans Academy API is running.",
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
  });
});

router.use("/auth", authRoutes);
router.use(publicHomeRoutes);
router.use(siteSettingsRoutes);
router.use(coursesRoutes);
router.use(testimonialsRoutes);
router.use(galleryRoutes);

module.exports = router;

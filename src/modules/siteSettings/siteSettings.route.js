const express = require("express");
const siteSettingsController = require("./siteSettings.controller");
const { authenticateAdmin, requireRole } = require("../../middlewares/auth.middleware");

const router = express.Router();

router.get("/site-settings", siteSettingsController.getSettings);
router.put(
  "/admin/site-settings",
  authenticateAdmin,
  requireRole("admin"),
  siteSettingsController.updateSettings
);

module.exports = router;

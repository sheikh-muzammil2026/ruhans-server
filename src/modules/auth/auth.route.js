const express = require("express");
const authController = require("./auth.controller");
const { authenticateUser } = require("../../middlewares/auth.middleware");
const { requireFields } = require("../../middlewares/validate.middleware");

const router = express.Router();

router.post(
  "/register",
  requireFields(["fullName", "email", "phone", "password"]),
  authController.register
);
router.post("/login", requireFields(["password"]), authController.login);
router.post("/logout", authController.logout);
router.get("/me", authenticateUser, authController.me);

module.exports = router;

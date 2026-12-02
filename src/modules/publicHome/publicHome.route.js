const express = require("express");
const publicHomeController = require("./publicHome.controller");

const router = express.Router();

router.get("/homepage", publicHomeController.getHomepage);

module.exports = router;

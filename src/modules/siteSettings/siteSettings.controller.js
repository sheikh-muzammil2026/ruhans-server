const { sendResponse } = require("../../utils/ApiResponse");
const siteSettingsService = require("./siteSettings.service");

async function getSettings(req, res) {
  const settings = await siteSettingsService.getSiteSettings();
  return sendResponse(res, {
    statusCode: 200,
    message: "Site settings loaded.",
    data: settings,
  });
}

async function updateSettings(req, res) {
  const updated = await siteSettingsService.updateSiteSettings(req.body);
  return sendResponse(res, {
    statusCode: 200,
    message: "Hero and stats settings updated successfully.",
    data: updated,
  });
}

module.exports = {
  getSettings,
  updateSettings,
};

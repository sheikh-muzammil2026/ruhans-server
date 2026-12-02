const { sendResponse } = require("../../utils/ApiResponse");
const publicHomeService = require("./publicHome.service");

async function getHomepage(req, res) {
  const payload = await publicHomeService.getHomepagePayload();
  return sendResponse(res, {
    statusCode: 200,
    message: "Homepage data loaded.",
    data: payload,
  });
}

module.exports = {
  getHomepage,
};

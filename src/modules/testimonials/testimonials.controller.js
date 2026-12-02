const { sendResponse } = require("../../utils/ApiResponse");
const testimonialsService = require("./testimonials.service");

async function getPublicTestimonials(req, res) {
  const items = await testimonialsService.listTestimonials({
    includeUnpublished: false,
  });
  return sendResponse(res, {
    statusCode: 200,
    message: "Student testimonials loaded.",
    data: items,
  });
}

async function getAdminTestimonials(req, res) {
  const items = await testimonialsService.listTestimonials({
    includeUnpublished: true,
  });
  return sendResponse(res, {
    statusCode: 200,
    message: "Admin testimonials loaded.",
    data: items,
  });
}

async function createTestimonial(req, res) {
  const item = await testimonialsService.createTestimonial(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: "Student testimonial added.",
    data: item,
  });
}

async function updateTestimonial(req, res) {
  const item = await testimonialsService.updateTestimonial(req.params.id, req.body);
  return sendResponse(res, {
    statusCode: 200,
    message: "Student testimonial updated.",
    data: item,
  });
}

async function reorderTestimonials(req, res) {
  const items = await testimonialsService.reorderTestimonials(req.body.orderedIds);
  return sendResponse(res, {
    statusCode: 200,
    message: "Testimonial order updated.",
    data: items,
  });
}

async function deleteTestimonial(req, res) {
  const result = await testimonialsService.deleteTestimonial(req.params.id);
  return sendResponse(res, {
    statusCode: 200,
    message: "Student testimonial deleted.",
    data: result,
  });
}

module.exports = {
  getPublicTestimonials,
  getAdminTestimonials,
  createTestimonial,
  updateTestimonial,
  reorderTestimonials,
  deleteTestimonial,
};

const { sendResponse } = require("../../utils/ApiResponse");
const galleryService = require("./gallery.service");

async function getPublicGallery(req, res) {
  const items = await galleryService.listGalleryItems({
    includeUnpublished: false,
    mediaType: req.query.mediaType,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Gallery items loaded.",
    data: items,
  });
}

async function getAdminGallery(req, res) {
  const items = await galleryService.listGalleryItems({
    includeUnpublished: true,
    mediaType: req.query.mediaType,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Admin gallery loaded.",
    data: items,
  });
}

async function createGalleryItem(req, res) {
  const item = await galleryService.createGalleryItem({
    body: req.body,
    file: req.file,
    req,
  });

  return sendResponse(res, {
    statusCode: 201,
    message: "Gallery item added successfully.",
    data: item,
  });
}

async function updateGalleryItem(req, res) {
  const item = await galleryService.updateGalleryItem(req.params.id, {
    body: req.body,
    file: req.file,
    req,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Gallery item updated successfully.",
    data: item,
  });
}

async function deleteGalleryItem(req, res) {
  const result = await galleryService.deleteGalleryItem(req.params.id);
  return sendResponse(res, {
    statusCode: 200,
    message: "Gallery item deleted.",
    data: result,
  });
}

module.exports = {
  getPublicGallery,
  getAdminGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};

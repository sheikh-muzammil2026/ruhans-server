const siteSettingsService = require("../siteSettings/siteSettings.service");
const coursesService = require("../courses/courses.service");
const testimonialsService = require("../testimonials/testimonials.service");
const galleryService = require("../gallery/gallery.service");

async function getHomepagePayload() {
  const [siteSettings, courses, testimonials, gallery] = await Promise.all([
    siteSettingsService.getSiteSettings(),
    coursesService.getPublicCoursesCatalog(),
    testimonialsService.listTestimonials({ includeUnpublished: false }),
    galleryService.listGalleryItems({ includeUnpublished: false }),
  ]);

  return {
    hero: siteSettings.hero,
    stats: siteSettings.stats,
    categories: courses.categories,
    videos: courses.videos,
    testimonials,
    gallery,
  };
}

module.exports = {
  getHomepagePayload,
};

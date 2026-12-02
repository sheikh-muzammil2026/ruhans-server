const { ensureDefaultAdmin } = require("../modules/auth/auth.service");
const {
  ensureDefaultSiteSettings,
} = require("../modules/siteSettings/siteSettings.service");
const {
  ensureDefaultCategories,
} = require("../modules/courses/courses.service");

async function seedDefaults() {
  await ensureDefaultAdmin();
  await ensureDefaultSiteSettings();
  await ensureDefaultCategories();
}

module.exports = { seedDefaults };

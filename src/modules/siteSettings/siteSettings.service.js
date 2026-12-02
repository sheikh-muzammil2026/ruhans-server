const SiteSettings = require("./siteSettings.model");
const { parseYouTubeUrl } = require("../../utils/videoUrlParser");
const ApiError = require("../../utils/ApiError");

async function ensureDefaultSiteSettings() {
  let settings = await SiteSettings.findOne({ key: "homepage" });
  if (!settings) {
    settings = await SiteSettings.create({ key: "homepage" });
    console.log("[Seed] Created default site_settings document.");
  }
  return settings;
}

async function getSiteSettings() {
  let settings = await SiteSettings.findOne({ key: "homepage" }).lean();
  if (!settings) {
    const created = await ensureDefaultSiteSettings();
    settings = created.toObject();
  }

  if (Array.isArray(settings.stats)) {
    settings.stats.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  return settings;
}

async function updateSiteSettings(payload = {}) {
  const settings = await ensureDefaultSiteSettings();

  if (payload.hero && typeof payload.hero === "object") {
    const heroInput = payload.hero;
    const stringFields = [
      "badgeText",
      "heading",
      "subheading",
      "instructorName",
      "instructorRole",
      "primaryCtaLabel",
      "primaryCtaHref",
      "secondaryCtaLabel",
      "secondaryCtaHref",
    ];

    for (const field of stringFields) {
      if (heroInput[field] !== undefined) {
        settings.hero[field] = String(heroInput[field]).trim();
      }
    }

    if (Array.isArray(heroInput.trustHighlights)) {
      settings.hero.trustHighlights = heroInput.trustHighlights
        .map((item) => String(item || "").trim())
        .filter(Boolean)
        .slice(0, 6);
    }

    if (heroInput.introVideoUrl !== undefined) {
      const rawUrl = String(heroInput.introVideoUrl || "").trim();
      if (!rawUrl) {
        settings.hero.introVideoUrl = "";
        settings.hero.introVideoId = "";
        settings.hero.introVideoEmbedUrl = "";
        settings.hero.introVideoThumbnail = "";
      } else {
        const parsed = parseYouTubeUrl(rawUrl);
        settings.hero.introVideoUrl = parsed.sourceUrl;
        settings.hero.introVideoId = parsed.videoId;
        settings.hero.introVideoEmbedUrl = parsed.embedUrl;
        settings.hero.introVideoThumbnail = parsed.thumbnailUrl;
      }
    }
  }

  if (payload.stats !== undefined) {
    if (!Array.isArray(payload.stats) || payload.stats.length !== 4) {
      throw new ApiError(400, "Stats must be an array containing exactly 4 metric items.");
    }

    settings.stats = payload.stats.map((item, idx) => {
      const label = String(item?.label || "").trim();
      const value = String(item?.value || "").trim();
      if (!label || !value) {
        throw new ApiError(400, `Stat item #${idx + 1} requires both value and label.`);
      }
      return {
        label,
        value,
        sublabel: String(item?.sublabel || "").trim(),
        order: Number.isFinite(Number(item?.order)) ? Number(item.order) : idx + 1,
      };
    });
  }

  await settings.save();
  return getSiteSettings();
}

module.exports = {
  ensureDefaultSiteSettings,
  getSiteSettings,
  updateSiteSettings,
};

const ApiError = require("./ApiError");

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "web.facebook.com",
  "fb.watch",
  "www.fb.watch",
]);

function normalizeUrlInput(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    throw new ApiError(400, "Video URL is required.");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    return new URL(withProtocol);
  } catch {
    throw new ApiError(400, "Invalid URL format. Please provide a valid YouTube or Facebook video URL.");
  }
}

function extractYouTubeId(parsedUrl) {
  const hostname = parsedUrl.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(hostname)) {
    return null;
  }

  const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
  let videoId = null;

  if (hostname === "youtu.be" || hostname === "www.youtu.be") {
    videoId = pathSegments[0] || null;
  } else if (parsedUrl.pathname === "/watch") {
    videoId = parsedUrl.searchParams.get("v");
  } else if (
    pathSegments.length >= 2 &&
    ["embed", "shorts", "live", "v"].includes(pathSegments[0])
  ) {
    videoId = pathSegments[1];
  }

  if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
    throw new ApiError(
      400,
      "Could not extract a valid YouTube video ID from the provided URL."
    );
  }

  return videoId;
}

function extractFacebookVideo(parsedUrl) {
  const hostname = parsedUrl.hostname.toLowerCase();
  if (!FACEBOOK_HOSTS.has(hostname)) {
    return null;
  }

  // Handle already-embedded Facebook plugin URLs by unwrapping href
  if (parsedUrl.pathname.includes("/plugins/video.php")) {
    const innerHref = parsedUrl.searchParams.get("href");
    if (!innerHref) {
      throw new ApiError(400, "Facebook embed URL is missing the video href parameter.");
    }
    return extractFacebookVideo(normalizeUrlInput(innerHref));
  }

  const pathname = parsedUrl.pathname.replace(/\/+$/, "");
  const segments = pathname.split("/").filter(Boolean);
  let videoId = "";

  if (hostname === "fb.watch" || hostname === "www.fb.watch") {
    if (!segments[0]) {
      throw new ApiError(400, "Invalid fb.watch video link.");
    }
    videoId = segments[0];
  } else if (pathname === "/watch") {
    videoId = parsedUrl.searchParams.get("v") || "";
    if (!videoId) {
      throw new ApiError(400, "Facebook /watch URL must include a ?v= video ID.");
    }
  } else if (segments[0] === "reel" && segments[1]) {
    videoId = segments[1];
  } else if (segments[0] === "share" && ["v", "r"].includes(segments[1]) && segments[2]) {
    videoId = segments[2];
  } else if (segments.includes("videos")) {
    const videosIndex = segments.indexOf("videos");
    const trailing = segments.slice(videosIndex + 1);
    const numericId = trailing.find((part) => /^\d+$/.test(part));
    videoId = numericId || trailing[trailing.length - 1] || "";
    if (!videoId) {
      throw new ApiError(400, "Invalid Facebook videos URL.");
    }
  } else if (segments[0] === "video.php" && parsedUrl.searchParams.get("v")) {
    videoId = parsedUrl.searchParams.get("v");
  } else {
    throw new ApiError(
      400,
      "Unsupported Facebook URL. Use a Facebook watch, reel, share/v, /videos/, or fb.watch link."
    );
  }

  const canonicalUrl = parsedUrl.toString();
  const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    canonicalUrl
  )}&show_text=false&width=560`;

  return {
    platform: "facebook",
    videoId,
    sourceUrl: canonicalUrl,
    embedUrl,
    thumbnailUrl: "",
  };
}

function parseVideoUrl(rawUrl, options = {}) {
  const { allowedPlatforms = ["youtube", "facebook"] } = options;
  const parsedUrl = normalizeUrlInput(rawUrl);

  const youtubeId = extractYouTubeId(parsedUrl);
  if (youtubeId) {
    if (!allowedPlatforms.includes("youtube")) {
      throw new ApiError(400, "YouTube URLs are not permitted for this field.");
    }
    return {
      platform: "youtube",
      videoId: youtubeId,
      sourceUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`,
      thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }

  const fbResult = extractFacebookVideo(parsedUrl);
  if (fbResult) {
    if (!allowedPlatforms.includes("facebook")) {
      throw new ApiError(
        400,
        "Only YouTube video URLs are supported for this field."
      );
    }
    return fbResult;
  }

  throw new ApiError(
    400,
    "Unsupported video platform. Please provide a valid YouTube or Facebook video URL."
  );
}

function parseYouTubeUrl(rawUrl) {
  return parseVideoUrl(rawUrl, { allowedPlatforms: ["youtube"] });
}

module.exports = {
  parseVideoUrl,
  parseYouTubeUrl,
};

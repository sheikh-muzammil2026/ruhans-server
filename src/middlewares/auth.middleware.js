const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../modules/auth/auth.model");

function extractToken(req) {
  if (req.cookies) {
    if (req.cookies[env.cookieName]) {
      return req.cookies[env.cookieName];
    }
    if (req.cookies[env.legacyCookieName]) {
      return req.cookies[env.legacyCookieName];
    }
  }

  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

async function authenticateUser(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return next(new ApiError(401, "Authentication required. Please sign in."));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub).select("-passwordHash").lean();

    if (!user) {
      return next(new ApiError(401, "Account no longer exists."));
    }

    req.user = user;
    req.admin = user;
    return next();
  } catch {
    return next(
      new ApiError(401, "Session expired or invalid token. Please sign in again.")
    );
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    const currentUser = req.user || req.admin;
    if (!currentUser) {
      return next(new ApiError(401, "Authentication required."));
    }

    if (!roles.includes(currentUser.role)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action.")
      );
    }

    return next();
  };
}

module.exports = {
  authenticateUser,
  authenticateAdmin: authenticateUser,
  requireRole,
};

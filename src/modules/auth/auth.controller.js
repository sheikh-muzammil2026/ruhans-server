const env = require("../../config/env");
const { sendResponse } = require("../../utils/ApiResponse");
const authService = require("./auth.service");

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? "none" : "lax",
    path: "/",
  };
}

async function register(req, res) {
  const result = await authService.registerUser(req.body || {});

  res.cookie(env.cookieName, result.token, getCookieOptions());

  return sendResponse(res, {
    statusCode: 201,
    message: "Account created successfully.",
    data: {
      user: result.user,
      token: result.token,
    },
  });
}

async function login(req, res) {
  const { identifier, email, phone, password } = req.body || {};
  const result = await authService.loginUser({
    identifier,
    email,
    phone,
    password,
  });

  res.cookie(env.cookieName, result.token, getCookieOptions());

  return sendResponse(res, {
    statusCode: 200,
    message: "Signed in successfully.",
    data: {
      user: result.user,
      admin: result.user,
      token: result.token,
    },
  });
}

async function logout(req, res) {
  const clearOptions = getClearCookieOptions();
  res.clearCookie(env.cookieName, clearOptions);
  res.clearCookie(env.legacyCookieName, clearOptions);

  return sendResponse(res, {
    statusCode: 200,
    message: "Signed out successfully.",
    data: null,
  });
}

async function me(req, res) {
  return sendResponse(res, {
    statusCode: 200,
    message: "Authenticated user profile.",
    data: authService.serializeUser(req.user),
  });
}

module.exports = {
  register,
  login,
  logout,
  me,
};

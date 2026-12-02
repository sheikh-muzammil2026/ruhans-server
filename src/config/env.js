const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const isProduction = process.env.NODE_ENV === "production";

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ruhans_academy",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  allowedOrigins: (
    process.env.ALLOWED_ORIGINS ||
    process.env.CLIENT_URL ||
    "http://localhost:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret:
    process.env.JWT_SECRET ||
    "ruhans-academy-dev-jwt-secret-change-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: "ra_auth_token",
  legacyCookieName: "ra_admin_token",
  adminSeed: {
    name: process.env.ADMIN_NAME || "Mehedi Alam Ruhan",
    email: (process.env.ADMIN_EMAIL || "admin@ruhansacademy.com").toLowerCase(),
    phone: process.env.ADMIN_PHONE || "01617225386",
    password: process.env.ADMIN_PASSWORD || "RuhanAdmin123!",
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    folder: process.env.CLOUDINARY_FOLDER || "ruhans-academy",
  },
};

env.cloudinary.isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

module.exports = env;

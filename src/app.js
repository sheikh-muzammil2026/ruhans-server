const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const env = require("./config/env");
const apiRouter = require("./routes");
const authRoutes = require("./modules/auth/auth.route");
const { LOCAL_UPLOAD_DIR } = require("./utils/mediaUpload");
const {
  notFoundHandler,
  globalErrorHandler,
} = require("./middlewares/error.middleware");

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(morgan(env.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Serve locally stored uploads when Cloudinary is not configured
app.use("/uploads", express.static(LOCAL_UPLOAD_DIR));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ruhans Academy Backend API",
    data: { version: "v1", health: "/api/v1/health" },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/v1", apiRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;

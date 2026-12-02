const env = require("./config/env");
const { connectDB } = require("./config/db");
const { seedDefaults } = require("./utils/seedDefaults");
const app = require("./app");

async function startServer() {
  try {
    await connectDB();
    await seedDefaults();

    const server = app.listen(env.port, () => {
      console.log(
        `[Server] Ruhans Academy API listening on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });

    const shutdown = (signal) => {
      console.log(`[Server] Received ${signal}. Shutting down cleanly...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("[Server] Startup failed:", error.message);
    process.exit(1);
  }
}

startServer();

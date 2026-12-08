import app from "./app";
import { env } from "./core/config/env";
import { logger } from "./core/logger/logger";
import {
  connectDatabase,
  disconnectDatabase,
} from "./core/database/mongodb";
import { initializeSocket } from "./core/socket/socket";

const PORT = env.PORT;

const startServer = async () => {
  await connectDatabase();

 

  const server = app.listen(PORT, () => {
  initializeSocket(server);

  logger.info(
    `🚀 RapidResQ API is running on http://localhost:${PORT}`
  );
});

  const shutdown = async () => {
    logger.info("🛑 Shutting down server...");

    server.close(async () => {
      await disconnectDatabase();

      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer();
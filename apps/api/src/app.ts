import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import routes from "./routes";

import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./core/config/swagger";

import { errorHandler } from "./middleware/error.middleware";
import { logger } from "./core/logger/logger";

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

app.use(morgan("dev"));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RapidResQ API is running 🚀",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});
logger.info("✅ app.ts loaded");
app.use("/api/v1", routes);
app.use(errorHandler);

export default app;
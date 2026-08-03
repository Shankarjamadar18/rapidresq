import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import routes from "./routes";

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(morgan("dev"));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RapidResQ API is running 🚀",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});
console.log("✅ app.ts loaded");
app.use("/api/v1", routes);

export default app;
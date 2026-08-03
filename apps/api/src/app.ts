import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import routes from './routes';

import { authenticate } from "./middleware/auth.middleware";

const app = express();

// Security middleware
app.use(helmet());

// Enable CORS
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// HTTP request logger
app.use(morgan('dev'));

// Health Check Route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RapidResQ API is running 🚀',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});
app.get(
  "/api/v1/profile",
  authenticate,
  (req: any, res) => {
    res.json({
      success: true,
      message: "Protected route accessed successfully",
      user: req.user,
    });
  }
);

app.use('/api/v1', routes);
export default app;
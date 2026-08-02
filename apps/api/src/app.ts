import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';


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

export default app;
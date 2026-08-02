import app from './app';
import { env } from './core/config/env';
import { logger } from './core/logger/logger';

const PORT = Number(env.PORT);

app.listen(PORT, () => {
  logger.info(`🚀 RapidResQ API is running on http://localhost:${PORT}`);
});
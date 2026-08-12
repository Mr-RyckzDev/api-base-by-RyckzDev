import app from './src/api.js';
import prisma from './src/config/database.client.js';
import { config } from './src/config/index.js';
import { displayBanner } from './src/utils/logger/banner.js';
import { logger } from './src/utils/logger/logger.js';

const startServer = async () => {
  try {
    if (!config.DATABASE_URL) {
      throw new Error('DATABASE_URL is not defined in environment variables.');
    }

    await prisma.$connect();
    
    displayBanner();
    logger.success('Database connected successfully');

    app.listen(config.PORT, () => {
      logger.success(`API running on port ${config.PORT}`);
    });
  } catch (error) {
    logger.error('Fatal startup error', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();

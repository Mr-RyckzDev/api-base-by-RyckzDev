import app from './src/app.js';
import { config } from './src/config/index.js';
import prisma from './src/config/database.client.js';
import initDatabase from "./src/database/init.js"
import { logger } from './src/utils/logger.utils.js';

const startServer = async () => {
  try {
    await prisma.$connect();
    logger.info('Database connected successfully');
    
    await initDatabase()
    logger.info('[✓]tabelas carregadas')
    
    const server = app.listen(config.PORT, () => {
      logger.info(`Asta Bot API running on port ${config.PORT} in ${config.NODE_ENV} mode`);
    });

    const gracefulShutdown = async () => {
      logger.info('Shutting down server...');
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Database disconnected');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

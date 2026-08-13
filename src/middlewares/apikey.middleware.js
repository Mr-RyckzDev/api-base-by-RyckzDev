import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

export const apiKeyMiddleware = async (req, res, next) => {
  try {
    const apiKeyHeader = req.headers['x-api-key'];

    if (!apiKeyHeader) {
      throw new AppError('API Key is missing', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const apiKey = await prisma.apiKey.findUnique({
      where: { key: apiKeyHeader },
      include: { user: true }
    });

    if (!apiKey) {
      throw new AppError('Invalid API Key', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsed: new Date() }
    });

    req.user = apiKey.user;
    req.apiKey = apiKey;

    next();
  } catch (error) {
    next(error);
  }
};

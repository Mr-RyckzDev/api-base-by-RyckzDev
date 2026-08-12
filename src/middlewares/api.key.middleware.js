import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { hashKey } from '../utils/api.key.utils.js';

export const apiKeyMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid Authorization header', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const rawKey = authHeader.split(' ')[1];
    const keyHash = hashKey(rawKey);

    const apiKey = await prisma.apiKey.findUnique({
      where: { keyHash },
      include: { user: true }
    });

    if (!apiKey) {
      throw new AppError('Invalid API Key', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    if (!apiKey.active) {
      throw new AppError('API Key is inactive', ERRORS.FORBIDDEN, STATUS.FORBIDDEN);
    }

    if (apiKey.expiresAt && new Date() > apiKey.expiresAt) {
      throw new AppError('API Key has expired', ERRORS.FORBIDDEN, STATUS.FORBIDDEN);
    }

    if (apiKey.requestLimit !== null && apiKey.requestCount >= apiKey.requestLimit) {
      throw new AppError('API Key request limit reached', ERRORS.TOO_MANY_REQUESTS, STATUS.TOO_MANY_REQUESTS);
    }

    const updatedApiKey = await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: {
        requestCount: {
          increment: 1
        }
      }
    });

    req.user = apiKey.user;
    req.apiKey = {
      id: updatedApiKey.id,
      plan: updatedApiKey.plan,
      requestCount: updatedApiKey.requestCount,
      requestLimit: updatedApiKey.requestLimit
    };

    next();
  } catch (error) {
    next(error);
  }
};

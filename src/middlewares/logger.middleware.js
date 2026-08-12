import { logger } from '../utils/logger/logger.js';

export const requestLogger = (req, res, next) => {
  logger.request(req.method, req.originalUrl, req.ip || req.socket.remoteAddress);

  const originalJson = res.json;

  res.json = function (body) {
    const errorCode = body?.error?.code || null;
    logger.response(req.method, req.originalUrl, res.statusCode, errorCode);
    return originalJson.call(this, body);
  };

  next();
};

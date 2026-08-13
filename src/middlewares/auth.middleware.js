import jwt from 'jsonwebtoken';
import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { config } from '../config/index.js';

export const jwtMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid Authorization header', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.JWT.SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, role: true }
    });

    if (!user) {
      throw new AppError('User not found', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      next(new AppError('Token expired', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED));
    } else {
      next(new AppError('Invalid token', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED));
    }
  }
};

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { config } from '../config/index.js';

export const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required', ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
  }

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new AppError('Invalid credentials', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
  }

  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || 'refresh_secret',
    { expiresIn: '7d' }
  );

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken }
  });

  const { passwordHash, refreshToken: _, ...safeUser } = user;

  return {
    user: safeUser,
    tokens: {
      accessToken,
      refreshToken
    }
  };
};

export const refresh = async (token) => {
  if (!token) {
    throw new AppError('Refresh token is required', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'refresh_secret');
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user || user.refreshToken !== token) {
      throw new AppError('Invalid or expired refresh token', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '15m' }
    );

    const newRefreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET || 'refresh_secret',
      { expiresIn: '7d' }
    );

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken }
    });

    return {
      tokens: {
        accessToken,
        refreshToken: newRefreshToken
      }
    };
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
  }
};

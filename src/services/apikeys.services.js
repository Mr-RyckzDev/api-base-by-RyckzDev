import crypto from 'crypto';
import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

export const createApiKey = async (userId, plan = 'COMMON') => {
  const rawKey = `nfs_${crypto.randomBytes(24).toString('hex')}`;
  
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

  const apiKey = await prisma.apiKey.create({
    data: {
      userId,
      keyHash,
      plan
    }
  });

  return { ...apiKey, rawKey };
};

export const getUserApiKeys = async (userId) => {
  return await prisma.apiKey.findMany({
    where: { userId },
    select: {
      id: true,
      plan: true,
      active: true,
      createdAt: true,
      requestCount: true,
      requestLimit: true
    }
  });
};

export const deleteApiKey = async (id, userId) => {
  if (!id || id === 'null') {
    throw new AppError('Invalid API Key ID', ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
  }

  const apiKey = await prisma.apiKey.findFirst({
    where: { id, userId }
  });

  if (!apiKey) {
    throw new AppError('API Key not found', 'NOT_FOUND', STATUS.NOT_FOUND);
  }

  await prisma.apiKey.delete({
    where: { id }
  });

  return true;
};

import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { getPlanConfig } from './plans.services.js';
import { generateApiKey } from '../utils/api.key.utils.js';

export const createApiKey = async (userId, planName) => {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new AppError('User not found', ERRORS.USER_NOT_FOUND, STATUS.NOT_FOUND);
  }

  const { expiresAt, requestLimit } = getPlanConfig(planName);
  const { rawKey, keyHash } = generateApiKey();

  const apiKey = await prisma.apiKey.create({
    data: {
      userId,
      keyHash,
      plan: planName,
      expiresAt,
      requestLimit
    }
  });

  const { keyHash: _, ...apiKeySafeData } = apiKey;

  return {
    key: rawKey,
    ...apiKeySafeData
  };
};

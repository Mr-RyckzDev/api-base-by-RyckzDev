import { createApiKeySchema } from '../schemas/api.keys.schemas.js';
import * as apiKeysService from '../services/api.keys.services.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { formatSuccess } from '../utils/data.formatter.utils.js';

export const create = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const validation = createApiKeySchema.safeParse(req.body);

    if (!validation.success) {
      const issues = validation.error?.issues || validation.error?.errors || [];
      const message = issues.length > 0 
        ? issues.map(err => err.message).join(', ') 
        : 'Invalid API Key data';

      throw new AppError(`Validation failed: ${message}`, ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
    }

    const apiKeyData = await apiKeysService.createApiKey(userId, validation.data.plan);

    return res.status(STATUS.CREATED).json(formatSuccess(apiKeyData));
  } catch (error) {
    next(error);
  }
};

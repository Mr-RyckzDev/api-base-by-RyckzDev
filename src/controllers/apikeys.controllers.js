import * as apiKeyService from '../services/apikeys.services.js';
import { formatSuccess } from '../utils/data.formatter.utils.js';
import { STATUS } from '../errors/status.codes.js';

export const create = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { plan } = req.body; 
    
    const newApiKey = await apiKeyService.createApiKey(userId, plan);
    return res.status(STATUS.CREATED).json(formatSuccess({ apiKey: newApiKey }));
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const apiKeys = await apiKeyService.getUserApiKeys(userId);
    return res.status(STATUS.OK).json(formatSuccess({ apiKeys }));
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    await apiKeyService.deleteApiKey(id, userId);
    return res.status(STATUS.OK).json(formatSuccess(null, 'API Key deleted successfully'));
  } catch (error) {
    next(error);
  }
};

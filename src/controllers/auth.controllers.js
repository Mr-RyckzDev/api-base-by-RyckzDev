import * as authService from '../services/auth.services.js';
import { formatSuccess } from '../utils/data.formatter.utils.js';
import { STATUS } from '../errors/status.codes.js';

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return res.status(STATUS.OK).json(formatSuccess(result));
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    return res.status(STATUS.OK).json(formatSuccess(result));
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    return res.status(STATUS.OK).json(formatSuccess(null, 'Logged out successfully'));
  } catch (error) {
    next(error);
  }
};

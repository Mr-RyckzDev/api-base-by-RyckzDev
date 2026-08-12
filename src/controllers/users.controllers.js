import { createUserSchema } from '../schemas/users.schemas.js';
import * as usersService from '../services/users.services.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { formatSuccess } from '../utils/data.formatter.utils.js';

export const create = async (req, res, next) => {
  try {
    const validation = createUserSchema.safeParse(req.body);

    if (!validation.success) {
      const issues = validation.error?.issues || validation.error?.errors || [];
      const message = issues.length > 0 
        ? issues.map(err => err.message).join(', ') 
        : 'Invalid user data';
        
      throw new AppError(`Validation failed: ${message}`, ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
    }

    const user = await usersService.createUser(validation.data);

    return res.status(STATUS.CREATED).json(formatSuccess(user));
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const usersData = await usersService.listUsers(page, limit);
    
    return res.status(STATUS.OK).json(formatSuccess(usersData));
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await usersService.getUserById(id);
    
    return res.status(STATUS.OK).json(formatSuccess(user));
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await usersService.updateUser(id, req.body);
    
    return res.status(STATUS.OK).json(formatSuccess(user));
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { oldPassword, newPassword } = req.body;
    
    await usersService.changePassword(id, oldPassword, newPassword);
    
    return res.status(STATUS.OK).json(formatSuccess({ message: 'Password updated successfully' }));
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    await usersService.deleteUser(id);
    
    return res.status(STATUS.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const { passwordHash: _, ...userSafeData } = req.user;
    
    return res.status(STATUS.OK).json(
      formatSuccess({
        user: userSafeData,
        apiKey: req.apiKey
      })
    );
  } catch (error) {
    next(error);
  }
};

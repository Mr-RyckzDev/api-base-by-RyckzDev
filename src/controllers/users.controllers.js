import { createUserSchema, updateUserSchema } from '../schemas/users.schemas.js';
import * as usersService from '../services/users.services.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { formatSuccess } from '../utils/data.formatter.utils.js';

export const create = async (req, res, next) => {
  try {
    const validation = createUserSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError('Invalid data', ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
    }

    const user = await usersService.createUser(validation.data);
    return res.status(STATUS.CREATED).json(formatSuccess({ user }));
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await usersService.getUserById(req.user.id);
    return res.status(STATUS.OK).json(formatSuccess({ user }));
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const validation = updateUserSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError('Invalid data', ERRORS.VALIDATION_ERROR, STATUS.BAD_REQUEST);
    }

    const user = await usersService.updateUser(req.user.id, validation.data);
    return res.status(STATUS.OK).json(formatSuccess({ user }));
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const users = await usersService.getAllUsers();
    return res.status(STATUS.OK).json(formatSuccess({ users }));
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await usersService.deleteUser(req.params.id);
    return res.status(STATUS.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
};

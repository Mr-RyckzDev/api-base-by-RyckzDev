import bcrypt from 'bcryptjs';
import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

const SALT_ROUNDS = 10;

const excludePassword = (user) => {
  const { passwordHash, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const checkUserExists = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError('User not found', ERRORS.USER_NOT_FOUND, STATUS.NOT_FOUND);
  }
  return user;
};

export const createUser = async (data) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new AppError('Email already in use', ERRORS.USER_ALREADY_EXISTS, STATUS.CONFLICT);
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash
    }
  });

  return excludePassword(user);
};

export const getUserById = async (id) => {
  const user = await checkUserExists(id);
  return excludePassword(user);
};

export const getUserByEmail = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('User not found', ERRORS.USER_NOT_FOUND, STATUS.NOT_FOUND);
  }
  return excludePassword(user);
};

export const listUsers = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.user.count()
  ]);

  return {
    data: users.map(excludePassword),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const updateUser = async (id, data) => {
  await checkUserExists(id);

  if (data.email) {
    const emailInUse = await prisma.user.findFirst({
      where: { email: data.email, id: { not: id } }
    });
    if (emailInUse) {
      throw new AppError('Email already in use by another user', ERRORS.USER_ALREADY_EXISTS, STATUS.CONFLICT);
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data
  });

  return excludePassword(updatedUser);
};

export const changePassword = async (id, oldPassword, newPassword) => {
  const user = await checkUserExists(id);

  const isValidPassword = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!isValidPassword) {
    throw new AppError('Invalid current password', ERRORS.UNAUTHORIZED, STATUS.UNAUTHORIZED);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.user.update({
    where: { id },
    data: { passwordHash }
  });

  return true;
};

export const deleteUser = async (id) => {
  await checkUserExists(id);
  
  await prisma.user.delete({
    where: { id }
  });

  return true;
};

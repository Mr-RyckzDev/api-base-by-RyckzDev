import bcrypt from 'bcryptjs';
import prisma from '../config/database.client.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

export const createUser = async (data) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new AppError('Email already in use', ERRORS.CONFLICT, STATUS.CONFLICT);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const { password, ...userData } = data;

  const user = await prisma.user.create({
    data: {
      ...userData,
      passwordHash
    }
  });

  const { passwordHash: _, refreshToken, ...safeUser } = user;
  return safeUser;
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    throw new AppError('User not found', ERRORS.NOT_FOUND, STATUS.NOT_FOUND);
  }

  const { passwordHash, refreshToken, ...safeUser } = user;
  return safeUser;
};

export const updateUser = async (id, data) => {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError('User not found', ERRORS.NOT_FOUND, STATUS.NOT_FOUND);
  }

  const updateData = { ...data };

  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 10);
    delete updateData.password;
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: updateData
  });

  const { passwordHash, refreshToken, ...safeUser } = updatedUser;
  return safeUser;
};

export const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError('User not found', ERRORS.NOT_FOUND, STATUS.NOT_FOUND);
  }

  await prisma.user.delete({ where: { id } });
  return true;
};

export const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });
  return users;
};

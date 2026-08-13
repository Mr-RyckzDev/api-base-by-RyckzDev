import { Router } from 'express';
import healthRoutes from './health.routes.js';
import usersRoutes from './users.routes.js';
import authRoutes from './auth.routes.js';
import apiKeysRoutes from './apikeys.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/api-keys', apiKeysRoutes);

export default router;

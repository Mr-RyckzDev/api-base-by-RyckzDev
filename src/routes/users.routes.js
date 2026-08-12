import { Router } from 'express';
import { create, me, list, getById, update, changePassword, remove } from '../controllers/users.controllers.js';
import apiKeysRoutes from './api.keys.routes.js';
import { apiKeyMiddleware } from '../middlewares/api.key.middleware.js';

const router = Router();

router.post('/', create);
router.get('/', apiKeyMiddleware, list);
router.get('/me', apiKeyMiddleware, me);
router.get('/:id', apiKeyMiddleware, getById);
router.put('/:id', apiKeyMiddleware, update);
router.patch('/:id/password', apiKeyMiddleware, changePassword);
router.delete('/:id', apiKeyMiddleware, remove);

router.use('/:userId/keys', apiKeysRoutes);

export default router;

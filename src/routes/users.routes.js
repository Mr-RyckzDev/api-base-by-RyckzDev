import { Router } from 'express';
import { create, getMe, updateMe, getAll, deleteUser } from '../controllers/users.controllers.js';
import { jwtMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = Router();

router.post('/', create);

router.get('/me', jwtMiddleware, getMe);
router.put('/me', jwtMiddleware, updateMe);

router.get('/', jwtMiddleware, requireRole(['ADMIN']), getAll);
router.delete('/:id', jwtMiddleware, requireRole(['ADMIN']), deleteUser);

export default router;

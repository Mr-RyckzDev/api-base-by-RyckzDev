import { Router } from 'express';
import { login, refresh, logout } from '../controllers/auth.controllers.js';
import { jwtMiddleware } from '../middlewares/auth.middleware.js';
import { authLimiter } from '../middlewares/rate-limit.middleware.js';

const router = Router();

router.post('/login', authLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', jwtMiddleware, logout);

export default router;

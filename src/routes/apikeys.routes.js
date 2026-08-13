import { Router } from 'express';
import { create, list, remove } from '../controllers/apikeys.controllers.js';
import { jwtMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(jwtMiddleware);

router.post('/', create);
router.get('/', list);
router.delete('/:id', remove);

export default router;

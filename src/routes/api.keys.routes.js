import { Router } from 'express';
import { create } from '../controllers/api.keys.controllers.js';

const router = Router({ mergeParams: true });

router.post('/', create);

export default router;

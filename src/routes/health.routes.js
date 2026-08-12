import { Router } from 'express';
import { checkHealth } from '../controllers/health.controllers.js';

const router = Router();

router.get('/', checkHealth);

export default router;

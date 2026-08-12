import helmet from 'helmet';
import cors from 'cors';
import { config } from '../index.js';

export const setupSecurity = (app) => {
  app.use(helmet());
  app.use(cors({
    origin: config.CORS_ORIGIN
  }));
};

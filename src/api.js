import express from 'express';
import { config } from './config/index.js';
import { setupSecurity } from './config/security/index.js';
import routes from './routes/index.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { requestLogger } from './middlewares/logger.middleware.js';

const app = express();

setupSecurity(app);

app.use(express.json());
app.use(requestLogger);

app.use(config.API_PREFIX, routes);

app.use(errorMiddleware);

export default app;

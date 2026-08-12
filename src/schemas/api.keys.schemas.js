import { z } from 'zod';

export const createApiKeySchema = z.object({
  plan: z.enum(['COMMON', 'PRO', 'PREMIUM', 'CREATOR'])
});

import crypto from 'crypto';

export const hashKey = (rawKey) => {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
};

export const generateApiKey = () => {
  const rawKey = `ak_${crypto.randomBytes(32).toString('hex')}`;
  const keyHash = hashKey(rawKey);
  
  return { rawKey, keyHash };
};

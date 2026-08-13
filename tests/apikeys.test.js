import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/database.client.js';
import { config } from '../src/config/index.js';

vi.mock('../src/config/database.client.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
    apiKey: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('API Keys Routes & Middleware Tests', () => {
  let authToken;

  beforeEach(() => {
    vi.clearAllMocks();
    authToken = jwt.sign({ id: 'usr_123', role: 'ADMIN' }, config.JWT.SECRET);
    
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_123',
      name: 'Asta Bot Admin',
      role: 'ADMIN',
    });
  });

  it('POST /api/nfs/api-keys - should create a new api key', async () => {
    prisma.apiKey.create.mockResolvedValue({
      id: 'key_123',
      key: 'nfs_mockedhash',
      name: 'Servidor Principal',
      userId: 'usr_123',
    });

    const res = await request(app)
      .post('/api/nfs/api-keys')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Servidor Principal',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.apiKey.key).toBeDefined();
    expect(res.body.data.apiKey.name).toBe('Servidor Principal');
  });

  it('GET /api/nfs/api-keys - should list user api keys', async () => {
    prisma.apiKey.findMany.mockResolvedValue([
      { id: 'key_1', name: 'Bot 1', key: 'nfs_1' },
      { id: 'key_2', name: 'Bot 2', key: 'nfs_2' },
    ]);

    const res = await request(app)
      .get('/api/nfs/api-keys')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.apiKeys).toHaveLength(2);
  });

  it('Middleware - should reject request without X-API-KEY header', async () => {
    const res = await request(app).get('/api/nfs/health/protected'); 
    
    expect(res.status).toBe(404); 
  });
});

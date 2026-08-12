import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

import app from '../src/api.js';
import prisma from '../src/config/database.client.js';

vi.mock('../src/config/database.client.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },

    apiKey: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe('API Base Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/nfs/health - should return ok status', async () => {
    const res = await request(app)
      .get('/api/nfs/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/nfs/users - should create a user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    prisma.user.create.mockResolvedValue({
      id: 'usr_123',
      name: 'Asta Bot',
      email: 'admin@astabot.app',
      passwordHash: 'hashed_password',
      role: 'CREATOR',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/nfs/users')
      .send({
        name: 'Asta Bot',
        email: 'admin@astabot.app',
        password: 'securepassword123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  it('POST /api/nfs/users - should reject duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_123',
    });

    const res = await request(app)
      .post('/api/nfs/users')
      .send({
        name: 'Asta Bot',
        email: 'admin@astabot.app',
        password: 'securepassword123',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('USER_ALREADY_EXISTS');
  });

  it('POST /api/nfs/users - should reject invalid payload', async () => {
    const res = await request(app)
      .post('/api/nfs/users')
      .send({
        name: 'A',
        email: 'invalid-email',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/nfs/users/:userId/keys - should create api key', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_123',
    });

    prisma.apiKey.create.mockResolvedValue({
      id: 'key_123',
      userId: 'usr_123',
      keyHash: 'hash',
      plan: 'PRO',
      expiresAt: new Date(),
      requestLimit: 20000,
      requestCount: 0,
      active: true,
    });

    const res = await request(app)
      .post('/api/nfs/users/usr_123/keys')
      .send({
        plan: 'PRO',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.key).toBeDefined();
    expect(res.body.data.requestLimit).toBe(20000);
  });

  it('POST /api/nfs/users/:userId/keys - should reject invalid plan', async () => {
    const res = await request(app)
      .post('/api/nfs/users/usr_123/keys')
      .send({
        plan: 'INVALID_PLAN',
      });

    expect(res.status).toBe(400);
  });

  it('GET /api/nfs/users/me - should reject expired key', async () => {
    const pastDate = new Date();
    pastDate.setMonth(pastDate.getMonth() - 1);

    prisma.apiKey.findUnique.mockResolvedValue({
      id: 'key_123',
      active: true,
      expiresAt: pastDate,
      requestLimit: 20000,
      requestCount: 0,
      plan: 'PRO',
      user: {
        id: 'usr_123',
      },
    });

    const res = await request(app)
      .get('/api/nfs/users/me')
      .set('Authorization', 'Bearer ak_dummykey');

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe('API Key has expired');
  });

  it('GET /api/nfs/users/me - should reject inactive key', async () => {
    prisma.apiKey.findUnique.mockResolvedValue({
      id: 'key_123',
      active: false,
      expiresAt: new Date(Date.now() + 100000),
      requestLimit: 20000,
      requestCount: 0,
      plan: 'PRO',
      user: {
        id: 'usr_123',
      },
    });

    const res = await request(app)
      .get('/api/nfs/users/me')
      .set('Authorization', 'Bearer ak_dummykey');

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe('API Key is inactive');
  });

  it('GET /api/nfs/users/me - should reject when limit is reached', async () => {
    prisma.apiKey.findUnique.mockResolvedValue({
      id: 'key_123',
      active: true,
      requestLimit: 15000,
      requestCount: 15000,
      expiresAt: new Date(Date.now() + 100000),
      plan: 'PRO',
      user: {
        id: 'usr_123',
      },
    });

    const res = await request(app)
      .get('/api/nfs/users/me')
      .set('Authorization', 'Bearer ak_dummykey');

    expect(res.status).toBe(429);
    expect(res.body.error.message).toBe('API Key request limit reached');
  });

  it('GET /api/nfs/users/me - should allow CREATOR plan (infinite)', async () => {
    prisma.apiKey.findUnique.mockResolvedValue({
      id: 'key_creator',
      active: true,
      requestLimit: null,
      requestCount: 500000,
      expiresAt: null,
      plan: 'CREATOR',
      user: {
        id: 'usr_123',
      },
    });

    prisma.apiKey.update.mockResolvedValue({
      id: 'key_creator',
      plan: 'CREATOR',
      requestCount: 500001,
      requestLimit: null,
    });

    const res = await request(app)
      .get('/api/nfs/users/me')
      .set('Authorization', 'Bearer ak_creator_dummykey');

    expect(res.status).toBe(200);
    expect(res.body.data.apiKey.requestCount).toBe(500001);
  });
});
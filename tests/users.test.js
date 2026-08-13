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
      create: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

describe('Users Routes Tests', () => {
  let adminToken;
  let userToken;

  beforeEach(() => {
    vi.clearAllMocks();
    adminToken = jwt.sign({ id: 'usr_admin', role: 'ADMIN' }, config.JWT.SECRET);
    userToken = jwt.sign({ id: 'usr_normal', role: 'USER' }, config.JWT.SECRET);
  });

  it('POST /api/nfs/users - should create a new user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'usr_new',
      name: 'Cupido Dark Interface',
      email: 'interface@astabot.app',
      role: 'USER',
      createdAt: new Date(),
    });

    const res = await request(app)
      .post('/api/nfs/users')
      .send({
        name: 'Cupido Dark Interface',
        email: 'interface@astabot.app',
        password: 'securepassword123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('interface@astabot.app');
  });

  it('POST /api/nfs/users - should reject duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'usr_existing' });

    const res = await request(app)
      .post('/api/nfs/users')
      .send({
        name: 'Clone Bot',
        email: 'interface@astabot.app',
        password: 'securepassword123',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('GET /api/nfs/users/me - should return authenticated user data', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_admin',
      name: 'Asta Bot',
      email: 'admin@astabot.app',
      role: 'ADMIN',
    });

    const res = await request(app)
      .get('/api/nfs/users/me')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Asta Bot');
  });

  it('GET /api/nfs/users - should block USER role from accessing all users list', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_normal',
      role: 'USER',
    });

    const res = await request(app)
      .get('/api/nfs/users')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/database.client.js';
import { config } from '../src/config/index.js';

vi.mock('../src/config/database.client.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe('Auth Routes Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('POST /api/nfs/auth/login - should authenticate user and return tokens', async () => {
    const passwordHash = await bcrypt.hash('securepassword123', 10);
    
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_123',
      name: 'Asta Bot Admin',
      email: 'admin@astabot.app',
      passwordHash,
      role: 'ADMIN',
    });

    prisma.user.update.mockResolvedValue({});

    const res = await request(app)
      .post('/api/nfs/auth/login')
      .send({
        email: 'admin@astabot.app',
        password: 'securepassword123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tokens.accessToken).toBeDefined();
    expect(res.body.data.tokens.refreshToken).toBeDefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('POST /api/nfs/auth/login - should reject invalid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/nfs/auth/login')
      .send({
        email: 'wrong@astabot.app',
        password: 'wrongpassword',
      });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/nfs/auth/refresh - should issue new tokens', async () => {
    const validRefreshToken = jwt.sign(
      { id: 'usr_123', role: 'ADMIN' },
      config.JWT.REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_123',
      refreshToken: validRefreshToken,
      role: 'ADMIN',
    });

    prisma.user.update.mockResolvedValue({});

    const res = await request(app)
      .post('/api/nfs/auth/refresh')
      .send({
        refreshToken: validRefreshToken,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tokens.accessToken).toBeDefined();
  });
});

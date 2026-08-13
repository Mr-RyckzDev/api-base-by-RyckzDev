import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Health Route Tests', () => {
  it('GET /api/nfs/health - should return ok status', async () => {
    const res = await request(app).get('/api/nfs/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

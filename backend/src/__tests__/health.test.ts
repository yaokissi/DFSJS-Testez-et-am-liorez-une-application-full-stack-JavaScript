import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('Health Check Endpoint (Supertest)', () => {
  it('GET /api/health devrait retourner 200 avec status ok', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      message: 'Yoga Studio API is running',
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { authService } from '../../services/auth.service';
import { CustomError } from '../../errors/custom-error';

vi.mock('../../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

describe('AuthController - Integration Tests (Supertest)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('devrait retourner 200 avec les données de connexion', async () => {
      const mockResponse = {
        id: 1,
        email: 'user@example.com',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        token: 'fake-jwt-token',
      };

      vi.mocked(authService.login).mockResolvedValueOnce(mockResponse);

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@example.com', password: 'password123' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponse);
      expect(authService.login).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123',
      });
    });

    it('devrait retourner 401 et un message en cas d identifiants invalides', async () => {
      vi.mocked(authService.login).mockRejectedValueOnce(
        new CustomError('Invalid credentials', 401)
      );

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'wrong@example.com', password: 'bad' });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ message: 'Invalid credentials' });
    });
  });

  describe('POST /api/auth/register', () => {
    it('devrait retourner 201 avec le nouvel utilisateur créé', async () => {
      const mockResponse = {
        id: 2,
        email: 'jane@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        admin: false,
        token: 'fake-register-token',
      };

      vi.mocked(authService.register).mockResolvedValueOnce(mockResponse);

      const response = await request(app).post('/api/auth/register').send({
        email: 'jane@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(mockResponse);
      expect(authService.register).toHaveBeenCalledWith({
        email: 'jane@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
      });
    });

    it('devrait retourner 400 en cas d email doublon', async () => {
      vi.mocked(authService.register).mockRejectedValueOnce(
        new CustomError('Email already exists', 400)
      );

      const response = await request(app).post('/api/auth/register').send({
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Email already exists' });
    });
  });
});

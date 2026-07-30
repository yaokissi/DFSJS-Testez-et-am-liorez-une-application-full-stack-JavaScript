import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from '../auth.service';
import { UserRepository } from '../../repositories/user.repository';
import * as bcrypt from 'bcrypt';
import * as jwtUtil from '../../utils/jwt.util';
import { CustomError } from '../../errors/custom-error';

vi.mock('bcrypt', () => ({
  compare: vi.fn(),
  hash: vi.fn(),
}));

describe('AuthService - Unit Tests', () => {
  let authService: AuthService;
  let mockUserRepo: Partial<UserRepository>;

  beforeEach(() => {
    vi.clearAllMocks();

    mockUserRepo = {
      findByEmail: vi.fn(),
      create: vi.fn(),
    };

    authService = new AuthService(mockUserRepo as UserRepository);
  });

  describe('login()', () => {
    it('devrait lever une erreur 400 si l email est manquant', async () => {
      await expect(authService.login({ password: 'password123' })).rejects.toThrow(
        new CustomError('Email is required', 400)
      );
    });

    it('devrait lever une erreur 400 si le mot de passe est manquant', async () => {
      await expect(authService.login({ email: 'test@example.com' })).rejects.toThrow(
        new CustomError('Password is required', 400)
      );
    });

    it('devrait lever une erreur 400 si email n est pas une string', async () => {
      await expect(authService.login({ email: 123 as any, password: 'password123' })).rejects.toThrow(
        new CustomError('Email must be a string', 400)
      );
    });

    it('devrait lever une erreur 400 si password n est pas une string', async () => {
      await expect(authService.login({ email: 'test@example.com', password: 123 as any })).rejects.toThrow(
        new CustomError('Password must be a string', 400)
      );
    });

    it('devrait lever une erreur 401 si l utilisateur n existe pas', async () => {
      vi.mocked(mockUserRepo.findByEmail!).mockResolvedValueOnce(null);

      await expect(
        authService.login({ email: 'notfound@example.com', password: 'password123' })
      ).rejects.toThrow(new CustomError('Invalid credentials', 401));
    });

    it('devrait lever une erreur 401 si le mot de passe est incorrect', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: '$2b$10$hashedpassword',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockUserRepo.findByEmail!).mockResolvedValueOnce(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValueOnce(false as never);

      await expect(
        authService.login({ email: 'test@example.com', password: 'wrongpassword' })
      ).rejects.toThrow(new CustomError('Invalid credentials', 401));
    });

    it('devrait connecter l utilisateur et retourner un token JWT en cas de succès', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: '$2b$10$hashedpassword',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockUserRepo.findByEmail!).mockResolvedValueOnce(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);
      vi.spyOn(jwtUtil, 'generateToken').mockReturnValue('mock-jwt-token');

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toEqual({
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        token: 'mock-jwt-token',
      });
    });
  });

  describe('register()', () => {
    it('devrait lever une erreur 400 si l email est manquant', async () => {
      await expect(
        authService.register({ password: 'password123', firstName: 'John', lastName: 'Doe' })
      ).rejects.toThrow(new CustomError('Email is required', 400));
    });

    it('devrait lever une erreur 400 si le mot de passe est manquant', async () => {
      await expect(
        authService.register({ email: 'test@example.com', firstName: 'John', lastName: 'Doe' })
      ).rejects.toThrow(new CustomError('Password is required', 400));
    });

    it('devrait lever une erreur 400 si le prénom est manquant', async () => {
      await expect(
        authService.register({ email: 'test@example.com', password: 'password123', lastName: 'Doe' })
      ).rejects.toThrow(new CustomError('First name is required', 400));
    });

    it('devrait lever une erreur 400 si le nom est manquant', async () => {
      await expect(
        authService.register({ email: 'test@example.com', password: 'password123', firstName: 'John' })
      ).rejects.toThrow(new CustomError('Last name is required', 400));
    });

    it('devrait lever une erreur 400 si le mot de passe fait moins de 8 caractères', async () => {
      await expect(
        authService.register({
          email: 'test@example.com',
          password: 'short',
          firstName: 'John',
          lastName: 'Doe',
        })
      ).rejects.toThrow(new CustomError('Password must be at least 8 characters', 400));
    });

    it('devrait lever une erreur 400 si l email existe déjà', async () => {
      const mockUser = {
        id: 1,
        email: 'existing@example.com',
        password: 'hashed',
        firstName: 'Existing',
        lastName: 'User',
        admin: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockUserRepo.findByEmail!).mockResolvedValueOnce(mockUser);

      await expect(
        authService.register({
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
        })
      ).rejects.toThrow(new CustomError('Email already exists', 400));
    });

    it('devrait enregistrer l utilisateur, hacher le mot de passe et retourner les données avec le token JWT', async () => {
      vi.mocked(mockUserRepo.findByEmail!).mockResolvedValueOnce(null);
      vi.mocked(bcrypt.hash).mockResolvedValueOnce('$2b$10$hashednewpassword' as never);
      vi.spyOn(jwtUtil, 'generateToken').mockReturnValue('new-user-jwt-token');

      const createdUser = {
        id: 2,
        email: 'new@example.com',
        password: '$2b$10$hashednewpassword',
        firstName: 'Jane',
        lastName: 'Smith',
        admin: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(mockUserRepo.create!).mockResolvedValueOnce(createdUser);

      const result = await authService.register({
        email: 'new@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
      });

      expect(mockUserRepo.create).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: '$2b$10$hashednewpassword',
        firstName: 'Jane',
        lastName: 'Smith',
        admin: false,
      });

      expect(result).toEqual({
        id: 2,
        email: 'new@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        admin: false,
        token: 'new-user-jwt-token',
      });
    });
  });
});

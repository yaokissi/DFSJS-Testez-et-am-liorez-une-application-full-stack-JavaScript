import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserService } from '../user.service';
import { UserRepository } from '../../repositories/user.repository';
import { CustomError } from '../../errors/custom-error';

describe('UserService - Unit Tests', () => {
  let userService: UserService;
  let mockUserRepo: Partial<UserRepository>;

  const mockDate = new Date('2026-01-01T00:00:00.000Z');
  const mockUser = {
    id: 10,
    email: 'user10@example.com',
    password: 'hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    admin: false,
    createdAt: mockDate,
    updatedAt: mockDate,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUserRepo = {
      findById: vi.fn(),
      delete: vi.fn(),
      update: vi.fn(),
    };

    userService = new UserService(mockUserRepo as UserRepository);
  });

  describe('getUserById()', () => {
    it('devrait lever une erreur 400 si l id est vide', async () => {
      await expect(userService.getUserById('')).rejects.toThrow(
        new CustomError('User ID is required', 400)
      );
    });

    it('devrait lever une erreur 400 si l id n est pas un nombre', async () => {
      await expect(userService.getUserById('invalid')).rejects.toThrow(
        new CustomError('Invalid user ID', 400)
      );
    });

    it('devrait lever une erreur 404 si l utilisateur n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(null);

      await expect(userService.getUserById('999')).rejects.toThrow(
        new CustomError('User not found', 404)
      );
    });

    it('devrait retourner l utilisateur trouve sans le mot de passe', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockUser);

      const result = await userService.getUserById('10');

      expect(result).toEqual({
        id: 10,
        email: 'user10@example.com',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        createdAt: mockDate,
        updatedAt: mockDate,
      });
    });
  });

  describe('deleteUser()', () => {
    it('devrait lever une erreur 400 si l id est vide', async () => {
      await expect(userService.deleteUser('', 10)).rejects.toThrow(
        new CustomError('User ID is required', 400)
      );
    });

    it('devrait lever une erreur 400 si l id est invalide', async () => {
      await expect(userService.deleteUser('abc', 10)).rejects.toThrow(
        new CustomError('Invalid user ID', 400)
      );
    });

    it('devrait lever une erreur 403 si l utilisateur essaie de supprimer le compte d un autre', async () => {
      await expect(userService.deleteUser('10', 99)).rejects.toThrow(
        new CustomError('You can only delete your own account', 403)
      );
    });

    it('devrait lever une erreur 404 si l utilisateur n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(null);

      await expect(userService.deleteUser('10', 10)).rejects.toThrow(
        new CustomError('User not found', 404)
      );
    });

    it('devrait supprimer le compte de l utilisateur avec succès', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockUser);
      vi.mocked(mockUserRepo.delete!).mockResolvedValueOnce(mockUser);

      const result = await userService.deleteUser('10', 10);

      expect(result).toEqual({ message: 'User deleted successfully' });
      expect(mockUserRepo.delete).toHaveBeenCalledWith(10);
    });
  });

  describe('promoteSelfToAdmin()', () => {
    it('devrait lever une erreur 403 si pas en mode development', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      await expect(userService.promoteSelfToAdmin(10)).rejects.toThrow(
        new CustomError('Admin self-promotion is only available in development', 403)
      );

      process.env.NODE_ENV = originalEnv;
    });

    it('devrait lever une erreur 401 si le requestingUserId est manquant', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      await expect(userService.promoteSelfToAdmin(undefined)).rejects.toThrow(
        new CustomError('Unauthorized', 401)
      );

      process.env.NODE_ENV = originalEnv;
    });

    it('devrait lever une erreur 404 si l utilisateur n existe pas', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(null);

      await expect(userService.promoteSelfToAdmin(10)).rejects.toThrow(
        new CustomError('User not found', 404)
      );

      process.env.NODE_ENV = originalEnv;
    });

    it('devrait retourner l utilisateur s il est dejà admin sans re-mettre a jour', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      const adminUser = { ...mockUser, admin: true };
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(adminUser);

      const result = await userService.promoteSelfToAdmin(10);

      expect(result.admin).toBe(true);
      expect(mockUserRepo.update).not.toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });

    it('devrait promouvoir l utilisateur en admin', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockUser);
      vi.mocked(mockUserRepo.update!).mockResolvedValueOnce({ ...mockUser, admin: true });

      const result = await userService.promoteSelfToAdmin(10);

      expect(result.admin).toBe(true);
      expect(mockUserRepo.update).toHaveBeenCalledWith(10, { admin: true });

      process.env.NODE_ENV = originalEnv;
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { userService } from '../../services/user.service';
import { CustomError } from '../../errors/custom-error';
import * as jwtUtil from '../../utils/jwt.util';

vi.mock('../../services/user.service', () => ({
  userService: {
    getUserById: vi.fn(),
    deleteUser: vi.fn(),
    promoteSelfToAdmin: vi.fn(),
  },
}));

describe('UserController - Integration Tests (Supertest)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(jwtUtil, 'verifyToken').mockReturnValue({ userId: 10 });
  });

  describe('GET /api/user/:id', () => {
    it('devrait retourner 401 si aucun token n est fourni', async () => {
      const response = await request(app).get('/api/user/10');
      expect(response.status).toBe(401);
    });

    it('devrait retourner 200 et les détails de l utilisateur', async () => {
      const mockUser = { id: 10, email: 'user10@example.com', firstName: 'John', lastName: 'Doe', admin: false };
      vi.mocked(userService.getUserById).mockResolvedValueOnce(mockUser as any);

      const response = await request(app)
        .get('/api/user/10')
        .set('Authorization', 'Bearer mock-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUser);
      expect(userService.getUserById).toHaveBeenCalledWith('10');
    });

    it('devrait retourner 404 si l utilisateur n existe pas', async () => {
      vi.mocked(userService.getUserById).mockRejectedValueOnce(
        new CustomError('User not found', 404)
      );

      const response = await request(app)
        .get('/api/user/999')
        .set('Authorization', 'Bearer mock-jwt-token');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: 'User not found' });
    });
  });

  describe('DELETE /api/user/:id', () => {
    it('devrait supprimer l utilisateur et retourner 200', async () => {
      vi.mocked(userService.deleteUser).mockResolvedValueOnce({ message: 'User deleted successfully' });

      const response = await request(app)
        .delete('/api/user/10')
        .set('Authorization', 'Bearer mock-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'User deleted successfully' });
      expect(userService.deleteUser).toHaveBeenCalledWith('10', 10);
    });

    it('devrait retourner 403 si l utilisateur tente de supprimer le compte d un autre', async () => {
      vi.mocked(userService.deleteUser).mockRejectedValueOnce(
        new CustomError('You can only delete your own account', 403)
      );

      const response = await request(app)
        .delete('/api/user/99')
        .set('Authorization', 'Bearer mock-jwt-token');

      expect(response.status).toBe(403);
      expect(response.body).toEqual({ message: 'You can only delete your own account' });
    });
  });

  describe('POST /api/user/promote-admin', () => {
    it('devrait promouvoir l utilisateur et retourner 200', async () => {
      const mockUser = { id: 10, email: 'user10@example.com', admin: true };
      vi.mocked(userService.promoteSelfToAdmin).mockResolvedValueOnce(mockUser as any);

      const response = await request(app)
        .post('/api/user/promote-admin')
        .set('Authorization', 'Bearer mock-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUser);
      expect(userService.promoteSelfToAdmin).toHaveBeenCalledWith(10);
    });
  });
});

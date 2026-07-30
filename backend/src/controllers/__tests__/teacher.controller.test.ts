import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { teacherService } from '../../services/teacher.service';
import { CustomError } from '../../errors/custom-error';
import * as jwtUtil from '../../utils/jwt.util';

vi.mock('../../services/teacher.service', () => ({
  teacherService: {
    getAllTeachers: vi.fn(),
    getTeacherById: vi.fn(),
  },
}));

describe('TeacherController - Integration Tests (Supertest)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(jwtUtil, 'verifyToken').mockReturnValue({ userId: 1 });
  });

  describe('GET /api/teacher', () => {
    it('devrait retourner 401 si aucun token n est fourni', async () => {
      const response = await request(app).get('/api/teacher');
      expect(response.status).toBe(401);
    });

    it('devrait retourner 200 et la liste des professeurs avec un token valide', async () => {
      const mockTeachers = [
        { id: 1, firstName: 'Margot', lastName: 'ROBBIE' },
        { id: 2, firstName: 'Ryan', lastName: 'GOSLING' },
      ];

      vi.mocked(teacherService.getAllTeachers).mockResolvedValueOnce(mockTeachers as any);

      const response = await request(app)
        .get('/api/teacher')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockTeachers);
    });
  });

  describe('GET /api/teacher/:id', () => {
    it('devrait retourner 200 et le professeur trouvé', async () => {
      const mockTeacher = { id: 1, firstName: 'Margot', lastName: 'ROBBIE' };
      vi.mocked(teacherService.getTeacherById).mockResolvedValueOnce(mockTeacher as any);

      const response = await request(app)
        .get('/api/teacher/1')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockTeacher);
      expect(teacherService.getTeacherById).toHaveBeenCalledWith('1');
    });

    it('devrait retourner 404 si le professeur n existe pas', async () => {
      vi.mocked(teacherService.getTeacherById).mockRejectedValueOnce(
        new CustomError('Teacher not found', 404)
      );

      const response = await request(app)
        .get('/api/teacher/999')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: 'Teacher not found' });
    });
  });
});

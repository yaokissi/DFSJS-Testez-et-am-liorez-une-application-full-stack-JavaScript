import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TeacherService } from '../teacher.service';
import { TeacherRepository } from '../../repositories/teacher.repository';
import { CustomError } from '../../errors/custom-error';

describe('TeacherService - Unit Tests', () => {
  let teacherService: TeacherService;
  let mockTeacherRepo: Partial<TeacherRepository>;

  const mockDate = new Date('2026-01-01T00:00:00.000Z');
  const mockTeachersList = [
    { id: 1, firstName: 'Margot', lastName: 'ROBBIE', createdAt: mockDate, updatedAt: mockDate },
    { id: 2, firstName: 'Ryan', lastName: 'GOSLING', createdAt: mockDate, updatedAt: mockDate },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    mockTeacherRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
    };

    teacherService = new TeacherService(mockTeacherRepo as TeacherRepository);
  });

  describe('getAllTeachers()', () => {
    it('devrait retourner la liste formatée de tous les professeurs', async () => {
      vi.mocked(mockTeacherRepo.findAll!).mockResolvedValueOnce(mockTeachersList);

      const result = await teacherService.getAllTeachers();

      expect(result).toEqual(mockTeachersList);
      expect(mockTeacherRepo.findAll).toHaveBeenCalledOnce();
    });
  });

  describe('getTeacherById()', () => {
    it('devrait lever une erreur 400 si l id est vide', async () => {
      await expect(teacherService.getTeacherById('')).rejects.toThrow(
        new CustomError('Teacher ID is required', 400)
      );
    });

    it('devrait lever une erreur 400 si l id n est pas un nombre valide', async () => {
      await expect(teacherService.getTeacherById('abc')).rejects.toThrow(
        new CustomError('Invalid teacher ID', 400)
      );
    });

    it('devrait lever une erreur 404 si le professeur n existe pas', async () => {
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValueOnce(null);

      await expect(teacherService.getTeacherById('999')).rejects.toThrow(
        new CustomError('Teacher not found', 404)
      );
    });

    it('devrait retourner les informations du professeur trouvé', async () => {
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValueOnce(mockTeachersList[0]);

      const result = await teacherService.getTeacherById('1');

      expect(result).toEqual(mockTeachersList[0]);
      expect(mockTeacherRepo.findById).toHaveBeenCalledWith(1);
    });
  });
});

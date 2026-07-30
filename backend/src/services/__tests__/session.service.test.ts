import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SessionService } from '../session.service';
import { SessionRepository } from '../../repositories/session.repository';
import { UserRepository } from '../../repositories/user.repository';
import { TeacherRepository } from '../../repositories/teacher.repository';
import { CustomError } from '../../errors/custom-error';

describe('SessionService - Unit Tests', () => {
  let sessionService: SessionService;
  let mockSessionRepo: Partial<SessionRepository>;
  let mockUserRepo: Partial<UserRepository>;
  let mockTeacherRepo: Partial<TeacherRepository>;

  const mockDate = new Date('2026-09-01T10:00:00.000Z');
  const mockTeacher = { id: 1, firstName: 'John', lastName: 'Doe', createdAt: mockDate, updatedAt: mockDate };
  const mockAdminUser = { id: 1, email: 'admin@example.com', password: 'h', firstName: 'A', lastName: 'U', admin: true, createdAt: mockDate, updatedAt: mockDate };
  const mockNormalUser = { id: 2, email: 'user@example.com', password: 'h', firstName: 'N', lastName: 'U', admin: false, createdAt: mockDate, updatedAt: mockDate };

  const mockSession = {
    id: 10,
    name: 'Ashtanga Yoga',
    date: mockDate,
    description: 'Série dynamique',
    teacherId: 1,
    createdAt: mockDate,
    updatedAt: mockDate,
    teacher: mockTeacher,
    participants: [{ user: { id: 2, firstName: 'N', lastName: 'U' } }],
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockSessionRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findParticipation: vi.fn(),
      addParticipant: vi.fn(),
      removeParticipant: vi.fn(),
    };

    mockUserRepo = {
      findById: vi.fn(),
    };

    mockTeacherRepo = {
      findById: vi.fn(),
    };

    sessionService = new SessionService(
      mockSessionRepo as SessionRepository,
      mockUserRepo as UserRepository,
      mockTeacherRepo as TeacherRepository
    );
  });

  describe('getAllSessions()', () => {
    it('devrait retourner la liste formatée des sessions', async () => {
      vi.mocked(mockSessionRepo.findAll!).mockResolvedValueOnce([mockSession as any]);

      const result = await sessionService.getAllSessions();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Ashtanga Yoga');
      expect(result[0].users).toEqual([2]);
    });
  });

  describe('getSessionById()', () => {
    it('devrait lever une erreur 400 si l id est manquant', async () => {
      await expect(sessionService.getSessionById('')).rejects.toThrow(
        new CustomError('Session ID is required', 400)
      );
    });

    it('devrait lever une erreur 400 si l id est invalide', async () => {
      await expect(sessionService.getSessionById('abc')).rejects.toThrow(
        new CustomError('Invalid session ID', 400)
      );
    });

    it('devrait lever une erreur 404 si la session n existe pas', async () => {
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(null);

      await expect(sessionService.getSessionById('999')).rejects.toThrow(
        new CustomError('Session not found', 404)
      );
    });

    it('devrait retourner les détails de la session', async () => {
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);

      const result = await sessionService.getSessionById('10');

      expect(result.id).toBe(10);
      expect(result.name).toBe('Ashtanga Yoga');
    });
  });

  describe('createSession()', () => {
    it('devrait lever une erreur 403 si l utilisateur n est pas admin', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockNormalUser);

      await expect(
        sessionService.createSession(
          { name: 'Yoga', date: '2026-09-01', description: 'Desc', teacherId: 1 },
          2
        )
      ).rejects.toThrow(new CustomError('Admin access required', 403));
    });

    it('devrait lever des erreurs 400 si des champs obligatoires sont manquants', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);

      await expect(sessionService.createSession({}, 1)).rejects.toThrow(
        new CustomError('Name is required', 400)
      );
      await expect(sessionService.createSession({ name: 'Yoga' }, 1)).rejects.toThrow(
        new CustomError('Date is required', 400)
      );
      await expect(sessionService.createSession({ name: 'Yoga', date: '2026-09-01' }, 1)).rejects.toThrow(
        new CustomError('Description is required', 400)
      );
      await expect(
        sessionService.createSession({ name: 'Yoga', date: '2026-09-01', description: 'Desc' }, 1)
      ).rejects.toThrow(new CustomError('Teacher ID is required', 400));
    });

    it('devrait lever une erreur 400 si teacherId est invalide', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);

      await expect(
        sessionService.createSession(
          { name: 'Yoga', date: '2026-09-01', description: 'Desc', teacherId: 'abc' },
          1
        )
      ).rejects.toThrow(new CustomError('Invalid teacher ID', 400));
    });

    it('devrait lever une erreur 404 si le professeur n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValueOnce(null);

      await expect(
        sessionService.createSession(
          { name: 'Yoga', date: '2026-09-01', description: 'Desc', teacherId: 99 },
          1
        )
      ).rejects.toThrow(new CustomError('Teacher not found', 404));
    });

    it('devrait créer la session avec succès', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValue(mockTeacher);
      vi.mocked(mockSessionRepo.create!).mockResolvedValueOnce(mockSession as any);

      const result = await sessionService.createSession(
        { name: 'Ashtanga Yoga', date: '2026-09-01', description: 'Série dynamique', teacherId: '1' },
        1
      );

      expect(result.id).toBe(10);
      expect(mockSessionRepo.create).toHaveBeenCalledOnce();
    });
  });

  describe('updateSession()', () => {
    it('devrait lever une erreur 400 si idString est manquant ou invalide', async () => {
      await expect(sessionService.updateSession('', {}, 1)).rejects.toThrow(
        new CustomError('Session ID is required', 400)
      );
      await expect(sessionService.updateSession('abc', {}, 1)).rejects.toThrow(
        new CustomError('Invalid session ID', 400)
      );
    });

    it('devrait lever une erreur 404 si la session a modifier n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(null);

      await expect(sessionService.updateSession('99', { name: 'New Name' }, 1)).rejects.toThrow(
        new CustomError('Session not found', 404)
      );
    });

    it('devrait lever une erreur 400 si le nouveau teacherId est invalide', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);

      await expect(
        sessionService.updateSession('10', { teacherId: 'invalid' }, 1)
      ).rejects.toThrow(new CustomError('Invalid teacher ID', 400));
    });

    it('devrait lever une erreur 404 si le nouveau professeur n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValueOnce(null);

      await expect(
        sessionService.updateSession('10', { teacherId: 99 }, 1)
      ).rejects.toThrow(new CustomError('Teacher not found', 404));
    });

    it('devrait mettre a jour la session avec succès', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockTeacherRepo.findById!).mockResolvedValueOnce(mockTeacher);

      const updatedSession = { ...mockSession, name: 'Hatha Yoga Modified' };
      vi.mocked(mockSessionRepo.update!).mockResolvedValueOnce(updatedSession as any);

      const result = await sessionService.updateSession(
        '10',
        { name: 'Hatha Yoga Modified', date: '2026-09-10', description: 'Modif', teacherId: 1 },
        1
      );

      expect(result.name).toBe('Hatha Yoga Modified');
      expect(mockSessionRepo.update).toHaveBeenCalledOnce();
    });
  });

  describe('deleteSession()', () => {
    it('devrait lever une erreur 400 si idString est manquant ou invalide', async () => {
      await expect(sessionService.deleteSession('', 1)).rejects.toThrow(
        new CustomError('Session ID is required', 400)
      );
      await expect(sessionService.deleteSession('abc', 1)).rejects.toThrow(
        new CustomError('Invalid session ID', 400)
      );
    });

    it('devrait lever une erreur 404 si la session n existe pas', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(null);

      await expect(sessionService.deleteSession('99', 1)).rejects.toThrow(
        new CustomError('Session not found', 404)
      );
    });

    it('devrait supprimer la session avec succès', async () => {
      vi.mocked(mockUserRepo.findById!).mockResolvedValue(mockAdminUser);
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockSessionRepo.delete!).mockResolvedValueOnce(mockSession as any);

      const result = await sessionService.deleteSession('10', 1);

      expect(result).toEqual({ message: 'Session deleted successfully' });
      expect(mockSessionRepo.delete).toHaveBeenCalledWith(10);
    });
  });

  describe('participate()', () => {
    it('devrait lever une erreur 400 si des parametres sont manquants ou invalides', async () => {
      await expect(sessionService.participate('', '2')).rejects.toThrow(
        new CustomError('Session ID is required', 400)
      );
      await expect(sessionService.participate('10', '')).rejects.toThrow(
        new CustomError('User ID is required', 400)
      );
      await expect(sessionService.participate('abc', '2')).rejects.toThrow(
        new CustomError('Invalid session ID', 400)
      );
      await expect(sessionService.participate('10', 'def')).rejects.toThrow(
        new CustomError('Invalid user ID', 400)
      );
    });

    it('devrait lever une erreur 404 si la session ou l utilisateur n existe pas', async () => {
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(null);
      await expect(sessionService.participate('10', '2')).rejects.toThrow(
        new CustomError('Session not found', 404)
      );

      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(null);
      await expect(sessionService.participate('10', '2')).rejects.toThrow(
        new CustomError('User not found', 404)
      );
    });

    it('devrait lever une erreur 400 si l utilisateur participe dejà', async () => {
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockNormalUser);
      vi.mocked(mockSessionRepo.findParticipation!).mockResolvedValueOnce({ id: 1 } as any);

      await expect(sessionService.participate('10', '2')).rejects.toThrow(
        new CustomError('User already participating in this session', 400)
      );
    });

    it('devrait ajouter la participation de l élève', async () => {
      vi.mocked(mockSessionRepo.findById!).mockResolvedValueOnce(mockSession as any);
      vi.mocked(mockUserRepo.findById!).mockResolvedValueOnce(mockNormalUser);
      vi.mocked(mockSessionRepo.findParticipation!).mockResolvedValueOnce(null);

      const result = await sessionService.participate('10', '2');

      expect(result).toEqual({ message: 'Successfully joined the session' });
      expect(mockSessionRepo.addParticipant).toHaveBeenCalledWith(10, 2);
    });
  });

  describe('unparticipate()', () => {
    it('devrait lever une erreur 400 si idString ou userIdString sont invalides', async () => {
      await expect(sessionService.unparticipate('', '2')).rejects.toThrow(
        new CustomError('Session ID is required', 400)
      );
      await expect(sessionService.unparticipate('10', '')).rejects.toThrow(
        new CustomError('User ID is required', 400)
      );
      await expect(sessionService.unparticipate('abc', '2')).rejects.toThrow(
        new CustomError('Invalid session ID', 400)
      );
      await expect(sessionService.unparticipate('10', 'xyz')).rejects.toThrow(
        new CustomError('Invalid user ID', 400)
      );
    });

    it('devrait lever une erreur 404 si la participation n existe pas', async () => {
      vi.mocked(mockSessionRepo.findParticipation!).mockResolvedValueOnce(null);

      await expect(sessionService.unparticipate('10', '2')).rejects.toThrow(
        new CustomError('Participation not found', 404)
      );
    });

    it('devrait supprimer la participation de l élève', async () => {
      vi.mocked(mockSessionRepo.findParticipation!).mockResolvedValueOnce({ id: 1 } as any);

      const result = await sessionService.unparticipate('10', '2');

      expect(result).toEqual({ message: 'Successfully left the session' });
      expect(mockSessionRepo.removeParticipant).toHaveBeenCalledWith(10, 2);
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { sessionService } from '../../services/session.service';
import { CustomError } from '../../errors/custom-error';
import * as jwtUtil from '../../utils/jwt.util';

vi.mock('../../services/session.service', () => ({
  sessionService: {
    getAllSessions: vi.fn(),
    getSessionById: vi.fn(),
    createSession: vi.fn(),
    updateSession: vi.fn(),
    deleteSession: vi.fn(),
    participate: vi.fn(),
    unparticipate: vi.fn(),
  },
}));

describe('SessionController - Integration Tests (Supertest)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(jwtUtil, 'verifyToken').mockReturnValue({ userId: 1 });
  });

  describe('GET /api/session', () => {
    it('devrait retourner 401 sans token', async () => {
      const response = await request(app).get('/api/session');
      expect(response.status).toBe(401);
    });

    it('devrait retourner 200 et la liste des sessions', async () => {
      const mockSessions = [{ id: 1, name: 'Hatha Yoga', users: [] }];
      vi.mocked(sessionService.getAllSessions).mockResolvedValueOnce(mockSessions as any);

      const response = await request(app)
        .get('/api/session')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockSessions);
    });
  });

  describe('GET /api/session/:id', () => {
    it('devrait retourner 200 et la session correspondante', async () => {
      const mockSession = { id: 1, name: 'Vinyasa Flow', users: [] };
      vi.mocked(sessionService.getSessionById).mockResolvedValueOnce(mockSession as any);

      const response = await request(app)
        .get('/api/session/1')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockSession);
      expect(sessionService.getSessionById).toHaveBeenCalledWith('1');
    });

    it('devrait retourner 404 si la session n existe pas', async () => {
      vi.mocked(sessionService.getSessionById).mockRejectedValueOnce(
        new CustomError('Session not found', 404)
      );

      const response = await request(app)
        .get('/api/session/999')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: 'Session not found' });
    });
  });

  describe('POST /api/session', () => {
    it('devrait créer une session et retourner 201', async () => {
      const newSession = { id: 2, name: 'Yin Yoga', teacherId: 1 };
      vi.mocked(sessionService.createSession).mockResolvedValueOnce(newSession as any);

      const response = await request(app)
        .post('/api/session')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ name: 'Yin Yoga', date: '2026-10-01', description: 'Relax', teacherId: 1 });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(newSession);
      expect(sessionService.createSession).toHaveBeenCalledWith(
        { name: 'Yin Yoga', date: '2026-10-01', description: 'Relax', teacherId: 1 },
        1
      );
    });
  });

  describe('PUT /api/session/:id', () => {
    it('devrait mettre a jour la session et retourner 200', async () => {
      const updatedSession = { id: 1, name: 'Vinyasa Modified' };
      vi.mocked(sessionService.updateSession).mockResolvedValueOnce(updatedSession as any);

      const response = await request(app)
        .put('/api/session/1')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ name: 'Vinyasa Modified' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(updatedSession);
      expect(sessionService.updateSession).toHaveBeenCalledWith('1', { name: 'Vinyasa Modified' }, 1);
    });
  });

  describe('DELETE /api/session/:id', () => {
    it('devrait supprimer la session et retourner 200', async () => {
      vi.mocked(sessionService.deleteSession).mockResolvedValueOnce({ message: 'Session deleted successfully' });

      const response = await request(app)
        .delete('/api/session/1')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Session deleted successfully' });
      expect(sessionService.deleteSession).toHaveBeenCalledWith('1', 1);
    });
  });

  describe('POST /api/session/:id/participate/:userId', () => {
    it('devrait enregistrer la participation d un élève', async () => {
      vi.mocked(sessionService.participate).mockResolvedValueOnce({ message: 'Successfully joined the session' });

      const response = await request(app)
        .post('/api/session/1/participate/10')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Successfully joined the session' });
      expect(sessionService.participate).toHaveBeenCalledWith('1', '10');
    });
  });

  describe('DELETE /api/session/:id/participate/:userId', () => {
    it('devrait retirer la participation d un élève', async () => {
      vi.mocked(sessionService.unparticipate).mockResolvedValueOnce({ message: 'Successfully left the session' });

      const response = await request(app)
        .delete('/api/session/1/participate/10')
        .set('Authorization', 'Bearer valid-jwt-token');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Successfully left the session' });
      expect(sessionService.unparticipate).toHaveBeenCalledWith('1', '10');
    });
  });
});

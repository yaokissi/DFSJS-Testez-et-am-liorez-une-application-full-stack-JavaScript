import { describe, it, expect, beforeEach, vi } from 'vitest';
import { sessionRepository } from '../session.repository';
import { prisma } from '../../config/prisma';

vi.mock('../../config/prisma', () => ({
  prisma: {
    session: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    sessionParticipation: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('SessionRepository - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('findAll devrait appeler prisma.session.findMany', async () => {
    vi.mocked(prisma.session.findMany).mockResolvedValueOnce([{ id: 1 }] as any);
    const result = await sessionRepository.findAll();
    expect(prisma.session.findMany).toHaveBeenCalled();
    expect(result).toEqual([{ id: 1 }]);
  });

  it('findById devrait appeler prisma.session.findUnique', async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.findById(1);
    expect(prisma.session.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: { teacher: true, participants: { include: { user: true } } },
    });
    expect(result).toEqual({ id: 1 });
  });

  it('create devrait appeler prisma.session.create', async () => {
    const data = { name: 'Yoga', date: new Date(), description: 'Desc', teacherId: 1 };
    vi.mocked(prisma.session.create).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.create(data);
    expect(prisma.session.create).toHaveBeenCalled();
    expect(result).toEqual({ id: 1 });
  });

  it('update devrait appeler prisma.session.update', async () => {
    vi.mocked(prisma.session.update).mockResolvedValueOnce({ id: 1, name: 'Modif' } as any);
    const result = await sessionRepository.update(1, { name: 'Modif' });
    expect(prisma.session.update).toHaveBeenCalled();
    expect(result).toEqual({ id: 1, name: 'Modif' });
  });

  it('delete devrait appeler prisma.session.delete', async () => {
    vi.mocked(prisma.session.delete).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.delete(1);
    expect(prisma.session.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toEqual({ id: 1 });
  });

  it('findParticipation devrait appeler prisma.sessionParticipation.findUnique', async () => {
    vi.mocked(prisma.sessionParticipation.findUnique).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.findParticipation(10, 2);
    expect(prisma.sessionParticipation.findUnique).toHaveBeenCalledWith({
      where: { sessionId_userId: { sessionId: 10, userId: 2 } },
    });
    expect(result).toEqual({ id: 1 });
  });

  it('addParticipant devrait appeler prisma.sessionParticipation.create', async () => {
    vi.mocked(prisma.sessionParticipation.create).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.addParticipant(10, 2);
    expect(prisma.sessionParticipation.create).toHaveBeenCalledWith({
      data: { sessionId: 10, userId: 2 },
    });
    expect(result).toEqual({ id: 1 });
  });

  it('removeParticipant devrait appeler prisma.sessionParticipation.delete', async () => {
    vi.mocked(prisma.sessionParticipation.delete).mockResolvedValueOnce({ id: 1 } as any);
    const result = await sessionRepository.removeParticipant(10, 2);
    expect(prisma.sessionParticipation.delete).toHaveBeenCalledWith({
      where: { sessionId_userId: { sessionId: 10, userId: 2 } },
    });
    expect(result).toEqual({ id: 1 });
  });
});

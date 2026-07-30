import { describe, it, expect, beforeEach, vi } from 'vitest';
import { teacherRepository } from '../teacher.repository';
import { prisma } from '../../config/prisma';

vi.mock('../../config/prisma', () => ({
  prisma: {
    teacher: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

describe('TeacherRepository - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('findAll devrait appeler prisma.teacher.findMany avec orderBy', async () => {
    vi.mocked(prisma.teacher.findMany).mockResolvedValueOnce([{ id: 1 }] as any);
    const result = await teacherRepository.findAll();
    expect(prisma.teacher.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });
    expect(result).toEqual([{ id: 1 }]);
  });

  it('findById devrait appeler prisma.teacher.findUnique', async () => {
    vi.mocked(prisma.teacher.findUnique).mockResolvedValueOnce({ id: 1 } as any);
    const result = await teacherRepository.findById(1);
    expect(prisma.teacher.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toEqual({ id: 1 });
  });
});

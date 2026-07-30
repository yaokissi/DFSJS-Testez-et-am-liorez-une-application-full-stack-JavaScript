import { describe, it, expect, beforeEach, vi } from 'vitest';
import { userRepository } from '../user.repository';
import { prisma } from '../../config/prisma';

vi.mock('../../config/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe('UserRepository - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('findByEmail devrait appeler prisma.user.findUnique', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ id: 1 } as any);
    const result = await userRepository.findByEmail('test@example.com');
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
    expect(result).toEqual({ id: 1 });
  });

  it('findById devrait appeler prisma.user.findUnique avec l id', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ id: 1 } as any);
    const result = await userRepository.findById(1);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toEqual({ id: 1 });
  });

  it('create devrait appeler prisma.user.create', async () => {
    vi.mocked(prisma.user.create).mockResolvedValueOnce({ id: 1 } as any);
    const data = { email: 'test@example.com', password: 'pass', firstName: 'A', lastName: 'B' };
    const result = await userRepository.create(data);
    expect(prisma.user.create).toHaveBeenCalledWith({ data });
    expect(result).toEqual({ id: 1 });
  });

  it('delete devrait appeler prisma.user.delete', async () => {
    vi.mocked(prisma.user.delete).mockResolvedValueOnce({ id: 1 } as any);
    const result = await userRepository.delete(1);
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toEqual({ id: 1 });
  });

  it('update devrait appeler prisma.user.update', async () => {
    vi.mocked(prisma.user.update).mockResolvedValueOnce({ id: 1, admin: true } as any);
    const result = await userRepository.update(1, { admin: true });
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { admin: true } });
    expect(result).toEqual({ id: 1, admin: true });
  });
});

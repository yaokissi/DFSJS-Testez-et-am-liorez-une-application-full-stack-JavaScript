import { describe, it, expect, vi, beforeEach } from 'vitest';
import { errorMiddleware } from '../error.middleware';
import { Request, Response, NextFunction } from 'express';
import { CustomError } from '../../errors/custom-error';

describe('ErrorMiddleware - Unit Tests', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {};
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();
  });

  it('devrait retourner le status code et le message d une CustomError', () => {
    const customErr = new CustomError('User not found', 404);

    errorMiddleware(customErr, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
  });

  it('devrait retourner 500 pour une erreur non gérée', () => {
    const genericErr = new Error('Unexpected database failure');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    errorMiddleware(genericErr, req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error' });

    consoleSpy.mockRestore();
  });
});

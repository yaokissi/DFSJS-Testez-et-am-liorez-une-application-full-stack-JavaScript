import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authMiddleware, AuthRequest } from '../auth.middleware';
import { Response, NextFunction } from 'express';
import * as jwtUtil from '../../utils/jwt.util';

describe('AuthMiddleware - Unit Tests', () => {
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      headers: {},
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    next = vi.fn();
  });

  it('devrait retourner 401 si l en-tête Authorization est manquant', () => {
    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'No token provided' });
    expect(next).not.toHaveBeenCalled();
  });

  it('devrait retourner 401 si le format du token est invalide (pas de token après Bearer)', () => {
    req.headers = { authorization: 'Bearer ' };

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid token format' });
    expect(next).not.toHaveBeenCalled();
  });

  it('devrait retourner 401 si le token est invalide ou expiré', () => {
    req.headers = { authorization: 'Bearer invalid-token' };
    vi.spyOn(jwtUtil, 'verifyToken').mockReturnValue(null);

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('devrait ajouter userId a la requete et appeler next() si le token est valide', () => {
    req.headers = { authorization: 'Bearer valid-jwt-token' };
    vi.spyOn(jwtUtil, 'verifyToken').mockReturnValue({ userId: 10 } as any);

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(req.userId).toBe(10);
    expect(next).toHaveBeenCalledOnce();
  });
});

import { describe, it, expect } from 'vitest';
import { generateToken, verifyToken } from '../jwt.util';

describe('JWT Util - Unit Tests', () => {
  it('devrait générer un token JWT valide pour un userId', () => {
    const token = generateToken(10);
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(10);
  });

  it('devrait vérifier et décoder un token JWT valide', () => {
    const token = generateToken(10);
    const decoded = verifyToken(token);

    expect(decoded).not.toBeNull();
    expect(decoded.userId).toBe(10);
  });

  it('devrait retourner null pour un token invalide ou corrompu', () => {
    const decoded = verifyToken('invalid.jwt.token');
    expect(decoded).toBeNull();
  });
});

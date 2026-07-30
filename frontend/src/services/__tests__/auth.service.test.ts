import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authService } from '../auth.service';
import api from '../api';

// On simule (mock) le module api pour éviter d'effectuer de vraies requêtes HTTP pendant les tests
vi.mock('../api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('AuthService - Unit Tests', () => {
  // Avant chaque test, on vide le localStorage pour partir d'un état propre
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('login()', () => {
    it('devrait enregistrer le token et l utilisateur dans le localStorage en cas de succès', async () => {
      // Données de test (mock de la réponse de l'API)
      const mockResponse = {
        data: {
          id: 1,
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          admin: false,
          token: 'jwt-token-123',
        },
      };

      // Configuration du mock api.post pour qu'il résolve avec mockResponse
      vi.mocked(api.post).mockResolvedValueOnce(mockResponse);

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      // Vérifications (assertions)
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result).toEqual(mockResponse.data);
      expect(localStorage.getItem('token')).toBe('jwt-token-123');
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockResponse.data));
    });

    it('ne devrait pas stocker dans localStorage si aucun token n est renvoyé', async () => {
      const mockResponse = { data: { id: 1, email: 'test@example.com' } };
      vi.mocked(api.post).mockResolvedValueOnce(mockResponse);

      await authService.login({ email: 'test@example.com', password: 'pass' });

      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('register()', () => {
    it('devrait enregistrer le nouveau compte et stocker les identifiants si un token est reçu', async () => {
      const mockResponse = {
        data: {
          id: 2,
          email: 'new@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          admin: false,
          token: 'new-user-token',
        },
      };
      vi.mocked(api.post).mockResolvedValueOnce(mockResponse);

      const registerData = {
        email: 'new@example.com',
        password: 'Password123',
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const result = await authService.register(registerData);

      expect(api.post).toHaveBeenCalledWith('/auth/register', registerData);
      expect(result).toEqual(mockResponse.data);
      expect(localStorage.getItem('token')).toBe('new-user-token');
    });

    it('ne devrait rien stocker si la réponse de register ne contient pas de token', async () => {
      const mockResponse = { data: { id: 2, email: 'new@example.com' } };
      vi.mocked(api.post).mockResolvedValueOnce(mockResponse);

      await authService.register({
        email: 'new@example.com',
        password: 'Password123',
        firstName: 'Jane',
        lastName: 'Smith',
      });

      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('logout()', () => {
    it('devrait supprimer le token et l utilisateur du localStorage', () => {
      localStorage.setItem('token', 'token-to-delete');
      localStorage.setItem('user', JSON.stringify({ id: 1 }));

      authService.logout();

      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  describe('getCurrentUser()', () => {
    it('devrait retourner l utilisateur stocké sous forme d objet', () => {
      const user = { id: 1, email: 'test@example.com', firstName: 'John' };
      localStorage.setItem('user', JSON.stringify(user));

      const result = authService.getCurrentUser();

      expect(result).toEqual(user);
    });

    it('devrait retourner null si aucun utilisateur n est présent dans le localStorage', () => {
      const result = authService.getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('updateCurrentUser()', () => {
    it('devrait mettre à jour l utilisateur stocké', () => {
      const initialUser = { id: 1, email: 'test@example.com', admin: false };
      localStorage.setItem('user', JSON.stringify(initialUser));

      const updated = authService.updateCurrentUser({ admin: true });

      expect(updated).toEqual({ id: 1, email: 'test@example.com', admin: true });
      expect(JSON.parse(localStorage.getItem('user') || '{}')).toEqual({
        id: 1,
        email: 'test@example.com',
        admin: true,
      });
    });

    it('devrait retourner null si aucun utilisateur n existe à mettre à jour', () => {
      const result = authService.updateCurrentUser({ admin: true });
      expect(result).toBeNull();
    });
  });

  describe('getToken() et isAuthenticated()', () => {
    it('getToken() devrait renvoyer le token s il existe', () => {
      localStorage.setItem('token', 'my-token');
      expect(authService.getToken()).toBe('my-token');
    });

    it('isAuthenticated() devrait retourner true si connecté et false sinon', () => {
      expect(authService.isAuthenticated()).toBe(false);

      localStorage.setItem('token', 'valid-token');
      expect(authService.isAuthenticated()).toBe(true);
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
    put: vi.fn(),
  },
}));

describe('App - Global Integration Tests (Routing & Authentication Flow)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('devrait rediriger l utilisateur non connecté vers la page /login s il tente d acceder a une route privée', () => {
    render(<App />);

    // L'utilisateur n'est pas connecté, il est redirigé de '/' vers '/sessions' puis vers '/login'
    expect(screen.getByRole('heading', { name: /Login to Yoga Studio/i })).toBeInTheDocument();
  });

  it('devrait permettre a un utilisateur de se connecter et de naviguer entre les pages', async () => {
    // 1. Mock de la réponse de login
    const loginUser = {
      id: 1,
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'jwt-john-token',
    };

    vi.mocked(api.post).mockResolvedValueOnce({ data: loginUser });
    vi.mocked(api.get).mockResolvedValue({ data: [] });

    render(<App />);

    // Remplissage du formulaire de connexion
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    // Attente de l'arrivée sur la page Sessions
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Yoga Sessions' })).toBeInTheDocument();
    });

    // 2. Navigation vers la page Profile
    fireEvent.click(screen.getByText('Profile'));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'My Profile' })).toBeInTheDocument();
    });

    // 3. Déconnexion
    fireEvent.click(screen.getByText('Logout'));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Login to Yoga Studio/i })).toBeInTheDocument();
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../Navbar';
import { authService } from '../../services/auth.service';

// On utilise vi.mock pour simuler ou espionner authService
vi.mock('../../services/auth.service', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    isAuthenticated: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('Navbar Component - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait afficher les liens Login et Register quand l utilisateur n est pas connecté', () => {
    // Configuration : utilisateur déconnecté
    vi.mocked(authService.isAuthenticated).mockReturnValue(false);
    vi.mocked(authService.getCurrentUser).mockReturnValue(null);

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    // Vérifications
    expect(screen.getByText('Yoga Studio')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    expect(screen.queryByText('Sessions')).not.toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  it('devrait afficher Sessions, Profile et Logout pour un utilisateur standard connecté', () => {
    // Configuration : utilisateur standard connecté
    vi.mocked(authService.isAuthenticated).mockReturnValue(true);
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Standard',
      admin: false,
      token: 'jwt-token',
    });

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText('Sessions')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
    // Le bouton Create Session ne doit PAS être visible pour un non-admin
    expect(screen.queryByText('Create Session')).not.toBeInTheDocument();
  });

  it('devrait afficher le lien Create Session si l utilisateur est un administrateur', () => {
    // Configuration : administrateur connecté
    vi.mocked(authService.isAuthenticated).mockReturnValue(true);
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 2,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'admin-jwt-token',
    });

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText('Create Session')).toBeInTheDocument();
  });

  it('devrait appeler authService.logout() lors du clic sur le bouton Logout', () => {
    vi.mocked(authService.isAuthenticated).mockReturnValue(true);
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Test',
      admin: false,
      token: 'token',
    });

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);

    expect(authService.logout).toHaveBeenCalledTimes(1);
  });
});

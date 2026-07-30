import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../Profile';
import api from '../../services/api';
import { authService } from '../../services/auth.service';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('../../services/auth.service', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    getToken: vi.fn(),
    logout: vi.fn(),
    updateCurrentUser: vi.fn(),
  },
}));

const mockUser = {
  id: 10,
  email: 'john.doe@example.com',
  firstName: 'John',
  lastName: 'Doe',
  admin: false,
  createdAt: '2026-01-15T00:00:00.000Z',
  updatedAt: '2026-01-15T00:00:00.000Z',
};

describe('Profile Page - Unit & Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authService.getToken).mockReturnValue('mock-jwt-token');
  });

  it('devrait afficher le profil utilisateur avec toutes ses informations', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    expect(screen.getByText('Loading profile...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'My Profile' })).toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Doe')).toBeInTheDocument();
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
      expect(screen.getByText('User')).toBeInTheDocument();
    });
  });

  it('devrait naviguer vers /sessions au clic sur Back to Sessions', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Back to Sessions' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Back to Sessions' }));
    expect(mockNavigate).toHaveBeenCalledWith('/sessions');
  });

  it('devrait indiquer "Administrator" pour le type de compte d un admin', async () => {
    const adminUser = { ...mockUser, admin: true };
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'admin@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: true,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: adminUser });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Administrator')).toBeInTheDocument();
    });
  });

  it('devrait supprimer le compte, deconnecter l utilisateur et le rediriger vers /login', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });
    vi.mocked(api.delete).mockResolvedValueOnce({ data: { message: 'Deleted' } });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/user/10', {
        headers: { Authorization: 'Bearer mock-jwt-token' },
      });
      expect(authService.logout).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    confirmSpy.mockRestore();
  });

  it('ne devrait pas supprimer le compte si l utilisateur annule la confirmation', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    expect(api.delete).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it('devrait afficher une alerte en cas d echec de suppression de compte', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });
    vi.mocked(api.delete).mockRejectedValueOnce(new Error('Delete error'));

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to delete account');
    });

    alertSpy.mockRestore();
  });

  it('devrait afficher "Failed to load user information" en cas d erreur API', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load user information')).toBeInTheDocument();
    });
  });

  it('devrait afficher "Failed to load profile" si aucun utilisateur n est retourne', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue(null);

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load profile')).toBeInTheDocument();
    });
  });

  it('devrait permettre de promouvoir l utilisateur en admin en mode Dev', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });
    vi.mocked(api.post).mockResolvedValueOnce({ data: { ...mockUser, admin: true } });

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    const promoteBtn = screen.getByRole('button', { name: 'Promote to Admin (Dev)' });
    fireEvent.click(promoteBtn);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/user/promote-admin',
        {},
        { headers: { Authorization: 'Bearer mock-jwt-token' } }
      );
      expect(authService.updateCurrentUser).toHaveBeenCalledWith({ admin: true });
    });
  });

  it('devrait afficher une erreur si la promotion en admin echoue', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockUser });
    vi.mocked(api.post).mockRejectedValueOnce(new Error('Promote error'));

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    const promoteBtn = screen.getByRole('button', { name: 'Promote to Admin (Dev)' });
    fireEvent.click(promoteBtn);

    await waitFor(() => {
      expect(screen.getByText('Failed to promote to admin')).toBeInTheDocument();
    });
  });
});

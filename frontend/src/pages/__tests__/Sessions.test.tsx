import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sessions from '../Sessions';
import api from '../../services/api';
import { authService } from '../../services/auth.service';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('../../services/auth.service', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    getToken: vi.fn(),
  },
}));

const mockSessions = [
  {
    id: 1,
    name: 'Hatha Yoga Flow',
    date: '2026-08-01T10:00:00.000Z',
    description: 'Relaxing flow session for all levels.',
    teacher: { id: 1, firstName: 'John', lastName: 'Doe' },
    users: [10, 20],
  },
  {
    id: 2,
    name: 'Vinyasa Power',
    date: '2026-08-02T14:00:00.000Z',
    description: 'Dynamic session for energy.',
    teacher: { id: 2, firstName: 'Jane', lastName: 'Smith' },
    users: [],
  },
];

describe('Sessions Page - Unit & Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authService.getToken).mockReturnValue('mock-jwt-token');
  });

  it('devrait affichait l ecran de chargement "Loading sessions..." puis la liste des sessions', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Test',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSessions });

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    // Vérification du chargement
    expect(screen.getByText('Loading sessions...')).toBeInTheDocument();

    // Attente du chargement et affichage des sessions
    await waitFor(() => {
      expect(screen.getByText('Hatha Yoga Flow')).toBeInTheDocument();
      expect(screen.getByText('Vinyasa Power')).toBeInTheDocument();
    });

    // Pour un utilisateur standard : pas de bouton "Create Session" ni "Delete"
    expect(screen.queryByText('Create Session')).not.toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    expect(screen.getAllByText('View Details')).toHaveLength(2);
  });

  it('devrait afficher le bouton Create Session et les boutons Delete si l utilisateur est admin', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSessions });

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hatha Yoga Flow')).toBeInTheDocument();
    });

    // Vérification des boutons admin
    expect(screen.getByText('Create Session')).toBeInTheDocument();
    expect(screen.getAllByText('Delete')).toHaveLength(2);
  });

  it('devrait afficher "No sessions available" si la liste renvoyée est vide', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Test',
      admin: false,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: [] });

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No sessions available')).toBeInTheDocument();
    });
  });

  it('devrait afficher un message d erreur en cas d échec du chargement', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue(null);
    vi.mocked(api.get).mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load sessions')).toBeInTheDocument();
    });
  });

  it('devrait supprimer une session lorsque l admin confirme la suppression', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValue({ data: mockSessions });
    vi.mocked(api.delete).mockResolvedValueOnce({ data: { message: 'Session deleted' } });

    // Mock de window.confirm pour répondre "true"
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hatha Yoga Flow')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this session?');
    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/session/1', {
        headers: { Authorization: 'Bearer mock-jwt-token' },
      });
    });

    confirmSpy.mockRestore();
  });

  it('ne devrait rien faire si l admin annule la suppression dans la boîte de dialogue', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSessions });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hatha Yoga Flow')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    expect(confirmSpy).toHaveBeenCalled();
    expect(api.delete).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it('devrait afficher une alerte en cas d échec de suppression', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-jwt-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSessions });
    vi.mocked(api.delete).mockRejectedValueOnce(new Error('Delete error'));

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Sessions />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hatha Yoga Flow')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to delete session');
    });

    alertSpy.mockRestore();
  });
});

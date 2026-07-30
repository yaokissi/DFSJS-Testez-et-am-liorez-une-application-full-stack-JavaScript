import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SessionDetail from '../SessionDetail';
import api from '../../services/api';
import { authService } from '../../services/auth.service';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: '1' }),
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
  },
}));

const mockSession = {
  id: 1,
  name: 'Ashtanga Primary Series',
  date: '2026-09-15T09:00:00.000Z',
  description: 'Intense traditional series.',
  teacher: { id: 1, firstName: 'Pattabhi', lastName: 'Jois' },
  users: [10],
};

describe('SessionDetail Page - Unit & Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authService.getToken).mockReturnValue('mock-token');
  });

  it('devrait afficher correctement les informations détaillées de la session', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 20,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'NonParticipant',
      admin: false,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Loading session...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Ashtanga Primary Series')).toBeInTheDocument();
      expect(screen.getByText(/Pattabhi Jois/)).toBeInTheDocument();
      expect(screen.getByText(/Intense traditional series./)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Join Session' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('devrait ignorer silencieusement la fin de requete en cas d annulation CanceledError', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 20,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Test',
      admin: false,
      token: 'mock-token',
    });

    const canceledErr = new Error('Canceled');
    canceledErr.name = 'CanceledError';
    vi.mocked(api.get).mockRejectedValueOnce(canceledErr);

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.queryByText('Failed to load session details')).not.toBeInTheDocument();
    });
  });

  it('devrait naviguer vers /sessions lors du clic sur Back to Sessions', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 20,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'NonParticipant',
      admin: false,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Back to Sessions' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Back to Sessions' }));
    expect(mockNavigate).toHaveBeenCalledWith('/sessions');
  });

  it('devrait afficher le bouton Delete et Edit si l utilisateur est administrateur', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ashtanga Primary Series')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('devrait permettre à un administrateur de naviguer vers la page d édition', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(mockNavigate).toHaveBeenCalledWith('/sessions/edit/1');
  });

  it('devrait supprimer la session et rediriger vers /sessions lorsque l admin confirme', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });
    vi.mocked(api.delete).mockResolvedValueOnce({ data: { message: 'Deleted' } });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/session/1', {
        headers: { Authorization: 'Bearer mock-token' },
      });
      expect(mockNavigate).toHaveBeenCalledWith('/sessions');
    });

    confirmSpy.mockRestore();
  });

  it('ne devrait rien faire si l admin annule la suppression', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(api.delete).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it('devrait afficher une alerte si la suppression échoue', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockSession });
    vi.mocked(api.delete).mockRejectedValueOnce(new Error('Delete error'));

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to delete session');
    });

    alertSpy.mockRestore();
  });

  it('devrait permettre à un élève de s inscrire à la session et gérer l alerte en cas d échec', async () => {
    const user = { id: 20, email: 'user@example.com', admin: false, token: 'mock-token' };
    vi.mocked(authService.getCurrentUser).mockReturnValue(user as any);
    vi.mocked(api.get).mockResolvedValue({ data: mockSession });
    vi.mocked(api.post).mockResolvedValueOnce({ data: { message: 'Joined' } });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Join Session' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Join Session' }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/session/1/participate/20', {}, {
        headers: { Authorization: 'Bearer mock-token' },
      });
    });

    vi.mocked(api.post).mockRejectedValueOnce(new Error('Join error'));
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    fireEvent.click(screen.getByRole('button', { name: 'Join Session' }));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to join session');
    });

    alertSpy.mockRestore();
  });

  it('devrait permettre à un élève déjà inscrit de se désinscrire et gérer l alerte en cas d échec', async () => {
    const user = { id: 10, email: 'user@example.com', admin: false, token: 'mock-token' };
    vi.mocked(authService.getCurrentUser).mockReturnValue(user as any);
    vi.mocked(api.get).mockResolvedValue({ data: mockSession });
    vi.mocked(api.delete).mockResolvedValueOnce({ data: { message: 'Left' } });

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Leave Session' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Leave Session' }));

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/session/1/participate/10', {
        headers: { Authorization: 'Bearer mock-token' },
      });
    });

    vi.mocked(api.delete).mockRejectedValueOnce(new Error('Leave error'));
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    fireEvent.click(screen.getByRole('button', { name: 'Leave Session' }));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to leave session');
    });

    alertSpy.mockRestore();
  });

  it('devrait afficher "Session not found" si la session est nulle ou en cas d erreur', async () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue(null);
    vi.mocked(api.get).mockRejectedValueOnce(new Error('404'));

    render(
      <MemoryRouter initialEntries={['/sessions/1']}>
        <Routes>
          <Route path="/sessions/:id" element={<SessionDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load session details')).toBeInTheDocument();
    });
  });
});

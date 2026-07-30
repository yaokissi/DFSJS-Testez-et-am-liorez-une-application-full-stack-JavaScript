import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SessionForm from '../SessionForm';
import api from '../../services/api';
import { authService } from '../../services/auth.service';

const mockNavigate = vi.fn();
let mockParamsId: string | undefined = undefined;

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: mockParamsId }),
  };
});

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock('../../services/auth.service', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    getToken: vi.fn(),
  },
}));

const mockTeachers = [
  { id: 1, firstName: 'John', lastName: 'Doe', createdAt: '', updatedAt: '' },
  { id: 2, firstName: 'Jane', lastName: 'Smith', createdAt: '', updatedAt: '' },
];

const mockSession = {
  id: 1,
  name: 'Yin Yoga Restorative',
  date: '2026-10-20T10:00:00.000Z',
  description: 'Deep relaxation.',
  teacher: { id: 2, firstName: 'Jane', lastName: 'Smith' },
  users: [],
};

describe('SessionForm Page - Unit & Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockParamsId = undefined;
    vi.mocked(authService.getToken).mockReturnValue('mock-token');
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      admin: true,
      token: 'mock-token',
    });
  });

  it('devrait rediriger l utilisateur vers /sessions s il n est pas administrateur', () => {
    vi.mocked(authService.getCurrentUser).mockReturnValue({
      id: 10,
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Standard',
      admin: false,
      token: 'mock-token',
    });

    render(
      <MemoryRouter>
        <SessionForm />
      </MemoryRouter>
    );

    expect(mockNavigate).toHaveBeenCalledWith('/sessions');
  });

  describe('Mode Création (Create Session)', () => {
    it('devrait afficher le formulaire vide en mode création et charger la liste des enseignants', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: mockTeachers });

      render(
        <MemoryRouter>
          <SessionForm />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { name: 'Create New Session' })).toBeInTheDocument();
      expect(screen.getByLabelText(/Session Name/i)).toHaveValue('');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      });
    });

    it('devrait avoir les attributs required sur tous les champs de création', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: mockTeachers });

      render(
        <MemoryRouter>
          <SessionForm />
        </MemoryRouter>
      );

      expect(screen.getByLabelText(/Session Name/i)).toBeRequired();
      expect(screen.getByLabelText(/Date/i)).toBeRequired();
      expect(screen.getByLabelText(/Teacher/i)).toBeRequired();
      expect(screen.getByLabelText(/Description/i)).toBeRequired();
    });

    it('devrait soumettre la création d une nouvelle session et rediriger vers /sessions', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: mockTeachers });
      vi.mocked(api.post).mockResolvedValueOnce({ data: { id: 3, name: 'New Flow' } });

      render(
        <MemoryRouter>
          <SessionForm />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      fireEvent.change(screen.getByLabelText(/Session Name/i), { target: { value: 'New Flow' } });
      fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2026-11-01' } });
      fireEvent.change(screen.getByLabelText(/Teacher/i), { target: { value: '1' } });
      fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Awesome new session.' } });

      fireEvent.click(screen.getByRole('button', { name: 'Create Session' }));

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith(
          '/session',
          {
            name: 'New Flow',
            date: '2026-11-01',
            teacherId: 1,
            description: 'Awesome new session.',
          },
          { headers: { Authorization: 'Bearer mock-token' } }
        );
        expect(mockNavigate).toHaveBeenCalledWith('/sessions');
      });
    });

    it('devrait afficher une erreur si la création échoue', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: mockTeachers });
      vi.mocked(api.post).mockRejectedValueOnce({
        response: { data: { message: 'Invalid session data' } },
      });

      render(
        <MemoryRouter>
          <SessionForm />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      fireEvent.change(screen.getByLabelText(/Session Name/i), { target: { value: 'Bad Session' } });
      fireEvent.change(screen.getByLabelText(/Date/i), { target: { value: '2026-11-01' } });
      fireEvent.change(screen.getByLabelText(/Teacher/i), { target: { value: '1' } });
      fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Desc' } });

      fireEvent.click(screen.getByRole('button', { name: 'Create Session' }));

      await waitFor(() => {
        expect(screen.getByText('Invalid session data')).toBeInTheDocument();
      });
    });
  });

  describe('Mode Édition (Edit Session)', () => {
    beforeEach(() => {
      mockParamsId = '1';
    });

    it('devrait pré-remplir le formulaire avec les données existantes de la session', async () => {
      vi.mocked(api.get)
        .mockResolvedValueOnce({ data: mockTeachers })
        .mockResolvedValueOnce({ data: mockSession });

      render(
        <MemoryRouter initialEntries={['/sessions/edit/1']}>
          <Routes>
            <Route path="/sessions/edit/:id" element={<SessionForm />} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { name: 'Edit Session' })).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByLabelText(/Session Name/i)).toHaveValue('Yin Yoga Restorative');
        expect(screen.getByLabelText(/Date/i)).toHaveValue('2026-10-20');
        expect(screen.getByLabelText(/Teacher/i)).toHaveValue('2');
        expect(screen.getByLabelText(/Description/i)).toHaveValue('Deep relaxation.');
      });
    });

    it('devrait mettre à jour la session en mode édition lors de la soumission', async () => {
      vi.mocked(api.get)
        .mockResolvedValueOnce({ data: mockTeachers })
        .mockResolvedValueOnce({ data: mockSession });
      vi.mocked(api.put).mockResolvedValueOnce({ data: { message: 'Updated' } });

      render(
        <MemoryRouter initialEntries={['/sessions/edit/1']}>
          <Routes>
            <Route path="/sessions/edit/:id" element={<SessionForm />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Session Name/i)).toHaveValue('Yin Yoga Restorative');
      });

      fireEvent.change(screen.getByLabelText(/Session Name/i), {
        target: { value: 'Updated Yin Yoga' },
      });

      fireEvent.click(screen.getByRole('button', { name: 'Update Session' }));

      await waitFor(() => {
        expect(api.put).toHaveBeenCalledWith(
          '/session/1',
          {
            name: 'Updated Yin Yoga',
            date: '2026-10-20',
            teacherId: 2,
            description: 'Deep relaxation.',
          },
          { headers: { Authorization: 'Bearer mock-token' } }
        );
        expect(mockNavigate).toHaveBeenCalledWith('/sessions');
      });
    });

    it('devrait retourner à /sessions si l utilisateur clique sur le bouton Cancel', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: mockTeachers });

      render(
        <MemoryRouter>
          <SessionForm />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(mockNavigate).toHaveBeenCalledWith('/sessions');
    });
  });
});

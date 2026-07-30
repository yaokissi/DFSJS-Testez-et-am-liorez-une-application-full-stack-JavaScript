import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../Login';
import { authService } from '../../services/auth.service';

// Mock de authService et useNavigate
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
  },
}));

describe('Login Page - Unit & Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait afficher correctement le formulaire de connexion', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Login to Yoga Studio/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Login/i })).toBeInTheDocument();
  });

  it('devrait posséder des attributs `required` sur les champs email et password', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText(/Email/i);
    const passwordInput = screen.getByLabelText(/Password/i);

    expect(emailInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });

  it('devrait connecter l utilisateur avec succès et le rediriger vers /sessions', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({
      id: 1,
      email: 'user@example.com',
      firstName: 'John',
      lastName: 'Doe',
      admin: false,
      token: 'jwt-token-123',
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    // Saisie des identifiants
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'password123' },
    });

    // Soumission du formulaire
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/sessions');
    });
  });

  it('devrait afficher un message d erreur en cas d identifiants incorrects (erreur API 401)', async () => {
    const errorResponse = {
      response: {
        data: {
          message: 'Invalid credentials',
        },
      },
    };
    vi.mocked(authService.login).mockRejectedValueOnce(errorResponse);

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'wrong@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'wrongpass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('devrait afficher un message d erreur par défaut si l API ne renvoie pas de message spécifique', async () => {
    vi.mocked(authService.login).mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'password' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText('Login failed')).toBeInTheDocument();
    });
  });
});

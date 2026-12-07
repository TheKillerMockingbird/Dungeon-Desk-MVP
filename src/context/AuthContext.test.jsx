
import { render, screen, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { useState } from 'react';
import { vi } from 'vitest';

const { mockSupabase, mockAuthStateCallback } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
  onAuthStateChange: vi.fn(),
  getSession: vi.fn(),
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
},
  },
  mockAuthStateCallback: { current: null },
}));

vi.mock('../lib/supabase', () => ({
  supabase: mockSupabase,
}));

function TestComponent() {
  const {
    user,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
  } = useAuth();

  const [result, setResult] = useState('');

  const handleRegister = async () => {
    const response = await register(
      'test@example.com',
      'password123',
      'TestUser'
    );

    setResult(JSON.stringify(response));
  };

  const handleLogin = async () => {
    const response = await login(
      'test@example.com',
      'password123'
    );

    setResult(JSON.stringify(response));
  };

  const handleLogout = async () => {
    const response = await logout();
    setResult(JSON.stringify(response));
  };

  return (
    <div>
      <p data-testid="loading">{loading ? 'yes' : 'no'}</p>
      <p data-testid="authenticated">
        {isAuthenticated ? 'yes' : 'no'}
      </p>
      <p data-testid="username">{user?.username || 'none'}</p>
      <p data-testid="email">{user?.email || 'none'}</p>
      <p data-testid="result">{result}</p>

      <button onClick={handleRegister}>Register</button>
      <button onClick={handleLogin}>Login</button>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();

    mockSupabase.auth.getSession.mockResolvedValue({
    data: { session: null },
    error: null,
  });

    mockSupabase.auth.onAuthStateChange.mockImplementation(
      (callback) => {
        mockAuthStateCallback.current = callback;

        return {
          data: {
            subscription: {
              unsubscribe: vi.fn(),
            },
          },
        };
      }
    );

    mockSupabase.auth.signUp.mockReset();
    mockSupabase.auth.signInWithPassword.mockReset();
    mockSupabase.auth.signOut.mockReset();
  });

  afterEach(() => {
    localStorage.clear();
  });

  async function renderAuth() {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    act(() => {
      mockAuthStateCallback.current('INITIAL_SESSION', null);
    });

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('no');
    });
  }

  it('starts unauthenticated', async () => {
    await renderAuth();

    expect(screen.getByTestId('authenticated')).toHaveTextContent('no');
    expect(screen.getByTestId('username')).toHaveTextContent('none');
  });

  it('registers a new user', async () => {
    mockSupabase.auth.signUp.mockResolvedValue({
      data: {
        user: { id: '123', email: 'test@example.com' },
        session: null,
      },
      error: null,
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Register').click();
    });

    expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
      options: {
        data: {
          username: 'TestUser',
        },
      },
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      '"success":true'
    );
  });

  it('requires email confirmation when no session is returned', async () => {
    mockSupabase.auth.signUp.mockResolvedValue({
      data: {
        user: { id: '123', email: 'test@example.com' },
        session: null,
      },
      error: null,
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Register').click();
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      '"requiresEmailConfirmation":true'
    );
  });

  it('returns registration errors', async () => {
    mockSupabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Email already registered' },
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Register').click();
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      'Email already registered'
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent('no');
  });

  it('logs in a user successfully', async () => {
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: '123',
          email: 'test@example.com',
          user_metadata: { username: 'TestUser' },
        },
      },
      error: null,
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Login').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('yes');
      expect(screen.getByTestId('username')).toHaveTextContent('TestUser');
      expect(screen.getByTestId('email')).toHaveTextContent(
        'test@example.com'
      );
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      '"success":true'
    );
  });

  it('returns login errors for invalid credentials', async () => {
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: 'Invalid login credentials' },
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Login').click();
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      'Invalid login credentials'
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent('no');
  });

  it('logs out a user successfully', async () => {
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: '123',
          email: 'test@example.com',
          user_metadata: { username: 'TestUser' },
        },
      },
      error: null,
    });

    mockSupabase.auth.signOut.mockResolvedValue({
      error: null,
    });

    await renderAuth();

    await act(async () => {
      screen.getByText('Login').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('yes');
    });

    await act(async () => {
      screen.getByText('Logout').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('no');
    });

    expect(screen.getByTestId('result')).toHaveTextContent(
      '"success":true'
    );
  });

  it('recognizes an existing session', async () => {
    await renderAuth();

    act(() => {
      mockAuthStateCallback.current('SIGNED_IN', {
        user: {
          id: '123',
          email: 'test@example.com',
          user_metadata: { username: 'ReturningUser' },
        },
      });
    });

    expect(screen.getByTestId('authenticated')).toHaveTextContent('yes');
    expect(screen.getByTestId('username')).toHaveTextContent(
      'ReturningUser'
    );
  });
});

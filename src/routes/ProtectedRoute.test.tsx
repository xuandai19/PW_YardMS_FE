import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from './ProtectedRoute';

const { useAuth } = vi.hoisted(() => ({ useAuth: vi.fn() }));

vi.mock('../context/AuthContext', () => ({ useAuth }));

afterEach(cleanup);

function renderRoute(requiredPermission?: string | string[]) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route element={<ProtectedRoute requiredPermission={requiredPermission} />}>
          <Route path="/protected" element={<p>Protected content</p>} />
        </Route>
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('redirects an anonymous visitor to login', () => {
    useAuth.mockReturnValue({ isAuthenticated: false });

    renderRoute();

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders the requested route for an authenticated visitor', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: [], permissions: [] },
    });

    renderRoute();

    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('returns a 403 page when the authenticated user lacks the route permission', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: ['STAFF'], permissions: ['GOODS_READ'] },
    });

    renderRoute('FINANCE_READ');

    expect(screen.getByRole('alert')).toHaveTextContent('403 — Forbidden');
  });

  it('allows a user with the required permission', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: ['STAFF'], permissions: ['FINANCE_WRITE'] },
    });

    renderRoute('FINANCE_READ');

    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  it('allows an administrator regardless of the listed permission', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: ['ADMIN'], permissions: [] },
    });

    renderRoute('FINANCE_READ');

    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});

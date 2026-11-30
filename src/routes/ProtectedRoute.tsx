import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

type ProtectedRouteProps = {
  requiredPermission?: string | string[];
  children?: ReactNode;
};

export function ProtectedRoute({ requiredPermission, children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (isLoading) {
    return <div role="status">Loading permissions...</div>;
  }
  if (requiredPermission) {
    const required = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
    const permissions = new Set(user?.permissions ?? []);
    const isAdmin = user?.roles.includes('ADMIN') || permissions.has('*');
    const allowed = isAdmin || required.some(permission => {
      if (permissions.has(permission)) return true;
      return permission.endsWith('_READ')
        && permissions.has(`${permission.slice(0, -'_READ'.length)}_WRITE`);
    });
    if (!allowed) {
      return <div role="alert" className="p-6">
        <h1 className="text-2xl font-semibold">403 — Forbidden</h1>
        <p>You do not have permission to access this page.</p>
      </div>;
    }
  }

  return children ?? <Outlet />;
}

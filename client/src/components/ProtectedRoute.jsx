import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import { getMe } from '../lib/auth';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const location = useLocation();
  const token = api.getToken();

  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // If admin route required, verify via API
  const [checked, setChecked] = React.useState(requireAdmin ? false : true);
  const [isAdminOk, setIsAdminOk] = React.useState(!requireAdmin);

  React.useEffect(() => {
    let cancelled = false;
    async function verify() {
      if (!requireAdmin) return;
      try {
        const me = await getMe();
        if (!cancelled) {
          setIsAdminOk(!!me?.isAdmin);
          setChecked(true);
        }
      } catch {
        if (!cancelled) {
          setIsAdminOk(false);
          setChecked(true);
        }
      }
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [requireAdmin]);

  if (!checked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <svg
          className="h-8 w-8 animate-spin text-primary-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
        </svg>
        <div className="mt-3 text-sm text-gray-600">Checking access...</div>
      </div>
    );
  }

  if (requireAdmin && !isAdminOk) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

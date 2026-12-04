import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, profile, authReady, isFirebaseReady } = useAuth();
  const location = useLocation();

  if (!isFirebaseReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFB] dark:bg-slate-950 px-6">
        <div className="max-w-md rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 p-6 text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Firebase Configuration Required
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Authentication and database settings are missing. Ensure Firebase configuration values are present.
          </p>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFB] dark:bg-slate-950 p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    const fallback =
      profile.role === 'admin'
        ? '/admin'
        : profile.role === 'partner'
          ? '/partner'
          : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}

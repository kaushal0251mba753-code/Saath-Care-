/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import UserDashboardPage from './pages/UserDashboardPage';
import ParentsPage from './pages/ParentsPage';
import VisitReportsPage from './pages/VisitReportsPage';
import ServiceRequestsPage from './pages/ServiceRequestsPage';
import PartnerPortalPage from './pages/PartnerPortalPage';
import AdminPanelPage from './pages/AdminPanelPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import SharedFamilyPage from './pages/SharedFamilyPage';
import {
  HelpSupportPage,
  NotFoundPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalAndHelpPages';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/help" element={<HelpSupportPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/shared/:shareId" element={<SharedFamilyPage />} />

                {/* Authenticated Family & Shared Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['user', 'admin']}>
                      <UserDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/parents"
                  element={
                    <ProtectedRoute allowedRoles={['user', 'admin']}>
                      <ParentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute allowedRoles={['user', 'partner', 'admin']}>
                      <VisitReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/requests"
                  element={
                    <ProtectedRoute allowedRoles={['user', 'admin']}>
                      <ServiceRequestsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Care Partner Route */}
                <Route
                  path="/partner"
                  element={
                    <ProtectedRoute allowedRoles={['partner', 'admin']}>
                      <PartnerPortalPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPanelPage />
                    </ProtectedRoute>
                  }
                />

                {/* Profile & Settings (All authenticated roles) */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfileSettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Custom 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

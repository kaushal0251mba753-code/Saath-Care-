import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    profile?.role === 'admin'
      ? '/admin'
      : profile?.role === 'partner'
        ? '/partner'
        : '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-element brand wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-teal-900 dark:text-teal-300 whitespace-nowrap shrink-0"
          >
            SaathCare
          </Link>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="/#how-it-works"
              className="hover:text-teal-800 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="/#pricing"
              className="hover:text-teal-800 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <Link
              to="/help"
              className="hover:text-teal-800 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Help & Support
            </Link>
            {user ? (
              <Link
                to="/profile"
                className="hover:text-teal-800 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Account
              </Link>
            ) : (
              <Link
                to="/login"
                className="hover:text-teal-800 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}
          </nav>

          {/* Zone 3: Single primary action CTA + mobile trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <Link
                to={dashboardPath}
                className="hidden sm:inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                Open Dashboard
              </Link>
            ) : (
              <a
                href="/#consultation"
                className="hidden sm:inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                Book Consultation
              </a>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-4 space-y-3">
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              How It Works
            </a>
            <a
              href="/#pricing"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Pricing
            </a>
            <Link
              to="/help"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Help & Support
            </Link>
            <Link
              to={user ? dashboardPath : '/login'}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {user ? 'Open Dashboard' : 'Sign In'}
            </Link>
            {!user && (
              <a
                href="/#consultation"
                onClick={() => setMobileOpen(false)}
                className="inline-block w-full text-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white"
              >
                Book Free Consultation
              </a>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <span className="font-display text-lg font-bold text-teal-900 dark:text-teal-300">
                SaathCare
              </span>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                Dedicated elder-care coordination in Bengaluru for NRI families in the US, UK, Canada, and UAE. Vetted local Care Partners, documented home visits, and real-time peace of mind.
              </p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
                Bengaluru Coordination Desk · Indiranagar, Bengaluru 560038
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a href="/#how-it-works" className="hover:text-teal-700 dark:hover:text-teal-300">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#pricing" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Care Plan Pricing
                  </a>
                </li>
                <li>
                  <Link to="/register" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Create Family Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Family & Partner Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Trust & Legal</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/help" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Help & Support
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-teal-700 dark:hover:text-teal-300">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 pt-1"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-4 w-4" /> Switch to Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4" /> Switch to Dark Mode
                      </>
                    )}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-500">
            <p>© {new Date().getFullYear()} SaathCare Elder Support Services. All rights reserved.</p>
            <p>Bengaluru Emergency Coordination Line: +91 80 4123 9800</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

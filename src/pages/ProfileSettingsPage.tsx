import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Upload } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { ConfirmModal } from '../components/ConfirmModal';
import { ResilientImage } from '../components/ResilientImage';
import { mapAuthErrorMessage, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { uploadImageFile } from '../lib/firebase';
import {
  updateUserPreferences,
  updateUserProfileDetails,
} from '../services/firestoreService';

type SettingsTab = 'profile' | 'security' | 'notifications';

export default function ProfileSettingsPage() {
  const { user, profile, changePassword, deleteAccount } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<SettingsTab>('profile');

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [timezone, setTimezone] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Preferences state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName || '');
    setPhone(profile.phone || '');
    setCountry(profile.country || 'United States');
    setTimezone(profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    setPhotoURL(profile.photoURL || '');
    setEmailNotifications(profile.preferences?.emailNotifications ?? true);
    setWhatsappAlerts(profile.preferences?.whatsappAlerts ?? true);
  }, [profile]);

  const hasPasswordProvider = user?.providerData.some((p) => p.providerId === 'password');

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);
    try {
      const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
      const url = await uploadImageFile(file, `avatars/${user.uid}/${safeName}`);
      setPhotoURL(url);
      await updateUserProfileDetails(user.uid, {
        fullName: fullName || profile?.fullName || 'User',
        phone,
        country,
        timezone,
        photoURL: url,
      });
      showToast('Profile photo updated', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to upload photo.';
      showToast('Upload failed', 'error', msg);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateUserProfileDetails(user.uid, {
        fullName,
        phone,
        country,
        timezone,
        photoURL,
      });
      showToast('Profile saved', 'success');
    } catch {
      showToast('Could not save profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'warning');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match', 'warning');
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      showToast('Password updated', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      showToast('Password update failed', 'error', mapAuthErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSavePreferences = async (nextTheme: 'light' | 'dark') => {
    if (!user) return;
    setTheme(nextTheme);
    setSavingPrefs(true);
    try {
      await updateUserPreferences(user.uid, {
        emailNotifications,
        whatsappAlerts,
        theme: nextTheme,
      });
      showToast('Preferences saved', 'success');
    } catch {
      showToast('Could not save preferences', 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDeleteAccount = async (password?: string) => {
    try {
      await deleteAccount(password);
      showToast('Account permanently deleted', 'info');
      navigate('/');
    } catch (err) {
      showToast('Account deletion failed', 'error', mapAuthErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Profile & Settings"
      subtitle="Manage your contact details, password security, notification alerts, and theme."
    >
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'profile', label: 'Profile' },
            { id: 'security', label: 'Security & Password' },
            { id: 'notifications', label: 'Notifications & Theme' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Profile */}
      {tab === 'profile' && (
        <div className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
              <ResilientImage
                src={photoURL}
                alt={fullName || 'User avatar'}
                className="h-full w-full object-cover"
                fallbackTitle={(fullName || 'U').slice(0, 2).toUpperCase()}
              />
            </div>
            <div>
              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingAvatar ? 'Uploading...' : 'Upload Photo (Max 5MB)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingAvatar}
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WebP stored in Firebase Storage.</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || user?.email || ''}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-3.5 py-2 text-sm text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="tel"
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Timezone
              </label>
              <input
                type="text"
                maxLength={80}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Security & Account Deletion */}
      {tab === 'security' && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Change Password
            </h2>
            {!hasPasswordProvider ? (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Your account is signed in via Google Authentication. Password management is handled through your Google account.
              </p>
            ) : (
              <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Current Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showCurr ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurr((s) => !s)}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400"
                    >
                      {showCurr ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      New Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showNew ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 pr-10 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((s) => !s)}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400"
                      >
                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type={showNew ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-rose-700 dark:text-rose-400">
              Delete Account
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Permanently remove your authentication record and SaathCare account profile. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Delete My Account
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Notifications & Theme */}
      {tab === 'notifications' && (
        <div className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Email Visit Report Summaries
                </p>
                <p className="text-xs text-slate-500">
                  Receive a copy of monthly check-in notes and vitals via email.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  WhatsApp Urgent Alerts
                </p>
                <p className="text-xs text-slate-500">
                  Instant WhatsApp updates for doctor escorts and emergency triggers.
                </p>
              </div>
              <input
                type="checkbox"
                checked={whatsappAlerts}
                onChange={(e) => setWhatsappAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
            </label>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Appearance Theme
                </p>
                <p className="text-xs text-slate-500">Choose light or dark interface surfaces.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSavePreferences('light')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    theme === 'light'
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePreferences('dark')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    theme === 'dark'
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={savingPrefs}
            onClick={() => handleSavePreferences(theme)}
            className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      )}

      <ConfirmModal
        open={deleteModalOpen}
        variant="danger"
        title="Permanently Delete Account?"
        description="Your authentication credentials and user profile will be permanently deleted. This cannot be reversed."
        confirmLabel="Permanently Delete"
        requirePassword={Boolean(hasPasswordProvider)}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
      />
    </DashboardLayout>
  );
}

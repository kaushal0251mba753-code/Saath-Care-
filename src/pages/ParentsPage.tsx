import React, { useEffect, useState } from 'react';
import { Copy, Edit2, Plus, Share2, Trash2, X } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createOrRefreshSharedFamilyLink,
  createParentProfile,
  deleteParentProfile,
  subscribeParents,
  subscribeSharedLinks,
  subscribeVisitReports,
  toggleSharedLinkStatus,
  updateParentProfile,
} from '../services/firestoreService';
import type { MedicationItem, ParentProfile, SharedFamilyLink, VisitReport } from '../types';

export default function ParentsPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [reports, setReports] = useState<VisitReport[]>([]);
  const [sharedLinks, setSharedLinks] = useState<SharedFamilyLink[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<ParentProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ParentProfile | null>(null);

  const [name, setName] = useState('');
  const [age, setAge] = useState('70');
  const [city, setCity] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [preferredHospital, setPreferredHospital] = useState('');
  const [conditionsInput, setConditionsInput] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFreq, setMedFreq] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubP = subscribeParents(user.uid, 'user', (list) => {
      setParents(list);
      setLoading(false);
    });
    const unsubR = subscribeVisitReports(user.uid, 'user', setReports);
    const unsubS = subscribeSharedLinks(user.uid, setSharedLinks);
    return () => {
      unsubP();
      unsubR();
      unsubS();
    };
  }, [user]);

  const resetForm = () => {
    setEditingParent(null);
    setName('');
    setAge('70');
    setCity('Bengaluru');
    setAddress('');
    setPreferredHospital('');
    setConditionsInput('');
    setMedicalNotes('');
    setEmergencyContact('');
    setMedications([]);
    setMedName('');
    setMedDosage('');
    setMedFreq('');
  };

  const openAddForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (p: ParentProfile) => {
    setEditingParent(p);
    setName(p.name);
    setAge(String(p.age));
    setCity(p.city);
    setAddress(p.address);
    setPreferredHospital(p.preferredHospital || '');
    setConditionsInput((p.chronicConditions || []).join(', '));
    setMedicalNotes(p.medicalNotes || '');
    setEmergencyContact(p.emergencyContact);
    setMedications(p.medications || []);
    setFormOpen(true);
  };

  const handleAddMedication = () => {
    if (!medName.trim()) return;
    setMedications((prev) => [
      ...prev,
      {
        name: medName.trim(),
        dosage: medDosage.trim() || 'As prescribed',
        frequency: medFreq.trim() || 'Daily',
      },
    ]);
    setMedName('');
    setMedDosage('');
    setMedFreq('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const chronicConditions = conditionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingParent) {
        await updateParentProfile(editingParent.parentId, {
          name,
          age: Number(age),
          city,
          address,
          preferredHospital,
          chronicConditions,
          medicalNotes,
          medications,
          emergencyContact,
        });
        showToast('Parent profile updated', 'success');
      } else {
        await createParentProfile(user.uid, profile?.fullName || 'NRI Family', {
          name,
          age: Number(age),
          city,
          address,
          preferredHospital,
          chronicConditions,
          medicalNotes,
          medications,
          emergencyContact,
        });
        showToast('Parent profile added', 'success');
      }
      setFormOpen(false);
      resetForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save parent profile.';
      showToast('Save failed', 'error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteParentProfile(deleteTarget.parentId);
      showToast('Parent profile removed', 'info');
      setDeleteTarget(null);
    } catch {
      showToast('Could not remove profile', 'error');
    }
  };

  const handleShareWithSibling = async (parent: ParentProfile) => {
    if (!user) return;
    const existing = sharedLinks.find((l) => l.parentId === parent.parentId);
    try {
      const shareId = await createOrRefreshSharedFamilyLink(
        user.uid,
        parent,
        reports,
        existing?.shareId
      );
      const url = `${window.location.origin}/shared/${shareId}`;
      await navigator.clipboard?.writeText(url);
      showToast(
        'Sibling view link copied',
        'success',
        'Share this read-only link with siblings abroad.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not generate link.';
      showToast('Share link error', 'error', msg);
    }
  };

  return (
    <DashboardLayout
      title="Parent Profiles"
      subtitle="Manage medical notes, regular medications, Bengaluru addresses, and sibling sharing."
    >
      <EmergencyBanner parents={parents} />

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {parents.length} {parents.length === 1 ? 'parent profile' : 'parent profiles'} enrolled
        </p>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Add Parent Profile
        </button>
      </div>

      {formOpen && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {editingParent ? `Edit ${editingParent.name}` : 'New Parent Profile'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Parent Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Raghavendra Rao"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Age (50–120) *
                </label>
                <input
                  type="number"
                  required
                  min={50}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Bengaluru Residential Address *
                </label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Hospital
                </label>
                <input
                  type="text"
                  maxLength={150}
                  value={preferredHospital}
                  onChange={(e) => setPreferredHospital(e.target.value)}
                  placeholder="Manipal Hospital, Old Airport Road"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Local Emergency Contact (India) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Uncle Suresh (+91 98450 11223)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Chronic Conditions (comma-separated)
                </label>
                <input
                  type="text"
                  value={conditionsInput}
                  onChange={(e) => setConditionsInput(e.target.value)}
                  placeholder="Type 2 Diabetes, Hypertension"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Regular Medications
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="Medicine (e.g. Metformin)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="Dosage (500mg)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={medFreq}
                  onChange={(e) => setMedFreq(e.target.value)}
                  placeholder="Schedule (After breakfast)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddMedication}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Add Medication
                </button>
              </div>
              {medications.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  {medications.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800"
                    >
                      <span>
                        <strong>{m.name}</strong> · {m.dosage} · {m.frequency}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMedications((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Medical & Care Notes
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Dietary preferences, mobility notes, primary cardiologist details..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingParent ? 'Save Changes' : 'Create Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : parents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            No parent profiles yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Add your mother or father’s Bengaluru address, preferred hospital, and medication schedule to start coordinating care.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-5 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Add First Parent Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {parents.map((p) => {
            const shareLink = sharedLinks.find((l) => l.parentId === p.parentId);
            return (
              <div
                key={p.parentId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{p.city}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Assigned Partner: {p.assignedPartnerName || 'Pending assignment'}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                      {p.name} · <span className="tabular-nums">{p.age} yrs</span>
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{p.address}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Preferred Hospital</p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">
                      {p.preferredHospital || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Local Emergency Contact</p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">{p.emergencyContact}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Chronic Conditions</p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">
                      {p.chronicConditions && p.chronicConditions.length > 0
                        ? p.chronicConditions.join(' · ')
                        : 'None listed'}
                    </p>
                  </div>
                </div>

                {p.medications && p.medications.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 mb-2">Regular Medications</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                      {p.medications.map((m, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800"
                        >
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {m.name}
                          </span>
                          <span className="text-slate-500">
                            {' '}
                            · {m.dosage} · {m.frequency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {p.medicalNotes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-2">
                    Notes: {p.medicalNotes}
                  </p>
                )}

                {/* Shared Family View Controls */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Shared Sibling Read-Only Access
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {shareLink && shareLink.isActive
                        ? `Active link: /shared/${shareLink.shareId}`
                        : 'Generate a read-only link so siblings can view visit photos and updates.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleShareWithSibling(p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/40 dark:border-teal-600/50 px-3 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 whitespace-nowrap"
                    >
                      {shareLink ? <Copy className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {shareLink ? 'Sync & Copy Link' : 'Generate Share Link'}
                    </button>
                    {shareLink && (
                      <button
                        type="button"
                        onClick={() =>
                          toggleSharedLinkStatus(shareLink.shareId, !shareLink.isActive)
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {shareLink.isActive ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        variant="danger"
        title="Delete Parent Profile?"
        description={`Are you sure you want to remove ${deleteTarget?.name || 'this profile'}? Historical visit reports will remain archived, but active partner assignments will stop.`}
        confirmLabel="Delete Profile"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
}

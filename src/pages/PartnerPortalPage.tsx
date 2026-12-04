import React, { useEffect, useState } from 'react';
import { Upload, CheckCircle2, X } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { uploadImageFile, validateImageFile } from '../lib/firebase';
import {
  createVisitReport,
  generateDocId,
  subscribeParents,
  subscribeServiceRequests,
  updateServiceRequestStatus,
} from '../services/firestoreService';
import type { ParentProfile, ServiceRequest, ServiceRequestStatus } from '../types';

export default function PartnerPortalPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedParentId, setSelectedParentId] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [vitalsRecorded, setVitalsRecorded] = useState(true);
  const [bpReading, setBpReading] = useState('124/78 mmHg');
  const [sugarReading, setSugarReading] = useState('112 mg/dL');
  const [mood, setMood] = useState('Cheerful & Alert');
  const [medicineCheck, setMedicineCheck] = useState('All stocked (15+ days)');
  const [homeSafety, setHomeSafety] = useState('Clear walkways, all safe');
  const [notes, setNotes] = useState('');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const role = profile?.role === 'admin' ? 'admin' : 'partner';

  useEffect(() => {
    if (!user) return;
    const unsubP = subscribeParents(user.uid, role, (list) => {
      setParents(list);
      if (list.length > 0 && !selectedParentId) {
        setSelectedParentId(list[0].parentId);
      }
      setLoading(false);
    });
    const unsubReq = subscribeServiceRequests(user.uid, role, setRequests);
    return () => {
      unsubP();
      unsubReq();
    };
  }, [user, role, selectedParentId]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const valid: File[] = [];
    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        showToast('Invalid photo', 'warning', `${file.name}: ${err}`);
      } else {
        valid.push(file);
      }
    }
    setPhotoFiles((prev) => [...prev, ...valid].slice(0, 6));
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    const targetParent = parents.find((p) => p.parentId === selectedParentId) || parents[0];
    if (!targetParent) {
      showToast('No assigned parent selected', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const tempFolder = generateDocId('batch');
      const photoUrls: string[] = [];
      for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const safeName = `${Date.now()}_${i}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
        const url = await uploadImageFile(
          file,
          `visitPhotos/${targetParent.parentId}/${tempFolder}/${safeName}`
        );
        photoUrls.push(url);
      }

      await createVisitReport({
        parentId: targetParent.parentId,
        parentName: targetParent.name,
        familyUid: targetParent.familyUid,
        partnerUid: user.uid,
        partnerName: profile.fullName,
        visitDate,
        checklist: {
          vitalsRecorded,
          bpReading,
          sugarReading,
          mood,
          medicineCheck,
          homeSafety,
        },
        notes,
        photoUrls,
      });

      showToast('Visit report published', 'success', `Report sent to ${targetParent.familyName || 'the family'}.`);
      setNotes('');
      setPhotoFiles([]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to publish visit report.';
      showToast('Submit failed', 'error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRequestStatus = async (
    req: ServiceRequest,
    nextStatus: ServiceRequestStatus
  ) => {
    try {
      await updateServiceRequestStatus(
        req.requestId,
        nextStatus,
        undefined,
        undefined,
        req.familyUid,
        req.title
      );
      showToast(`Request marked ${nextStatus.replace('_', ' ')}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Update failed.';
      showToast('Could not update status', 'error', msg);
    }
  };

  return (
    <DashboardLayout
      title="Care Partner Portal"
      subtitle="Manage assigned Bengaluru families, submit photo-backed visit reports, and update escort tasks."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Assigned Families & Active Escorts/Tasks */}
        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Assigned Parents ({parents.length})
            </h2>

            {loading ? (
              <div className="mt-4 h-32 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ) : parents.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                No parents are assigned to your Care Partner account yet. An Admin assigns families from the Admin Console.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {parents.map((p) => (
                  <div key={p.parentId} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {p.name} ({p.age} yrs)
                      </p>
                      <span className="text-xs text-slate-500">{p.city}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{p.address}</p>
                    <p className="text-xs text-slate-500">
                      Hospital: {p.preferredHospital || 'Any nearby'} · Emergency: {p.emergencyContact}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Scheduled Escorts & Service Tasks ({requests.length})
            </h2>

            {requests.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                No assigned doctor escorts, medicine deliveries, or emergency tasks right now.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.requestId}
                    className={`rounded-lg border p-4 space-y-2 ${
                      req.type === 'emergency'
                        ? 'border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-500">
                          {req.parentName} · {req.type.replace('_', ' ')}
                          {req.preferredDate ? ` · ${req.preferredDate}` : ''}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {req.title}
                        </p>
                      </div>
                      <span className="text-xs font-semibold capitalize text-teal-800 dark:text-teal-300">
                        {req.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{req.details}</p>

                    {req.status !== 'completed' ? (
                      <div className="pt-2 flex flex-wrap gap-2">
                        {req.status === 'assigned' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateRequestStatus(req, 'in_progress')}
                            className="rounded-lg border border-teal-700/40 px-3 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50"
                          >
                            Start Task
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleUpdateRequestStatus(req, 'completed')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium pt-1">
                        Completed
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Submit Visit Report Form */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Submit Structured Visit Report
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Log vitals, medication check, and upload visit photos (max 5 MB per image).
          </p>

          {parents.length === 0 ? (
            <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
              You must be assigned to a parent before submitting a visit report.
            </p>
          ) : (
            <form onSubmit={handleSubmitReport} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Parent *
                  </label>
                  <select
                    value={selectedParentId || parents[0]?.parentId}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {parents.map((p) => (
                      <option key={p.parentId} value={p.parentId}>
                        {p.name} ({p.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Visit Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Blood Pressure Reading
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={bpReading}
                    onChange={(e) => setBpReading(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Blood Sugar Reading
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={sugarReading}
                    onChange={(e) => setSugarReading(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Mood
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Medicine Stock
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={medicineCheck}
                    onChange={(e) => setMedicineCheck(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Home Safety
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={homeSafety}
                    onChange={(e) => setHomeSafety(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={vitalsRecorded}
                  onChange={(e) => setVitalsRecorded(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                <span>Vitals verified in person during visit</span>
              </label>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Visit Summary & Observations *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe appetite, mobility, medication adherence, and any upcoming doctor needs..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Visit Photos (Optional, up to 6 images, max 5 MB each)
                </label>
                <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-4 py-4 text-sm text-slate-600 dark:text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <Upload className="h-4 w-4" />
                  <span>Select JPG / PNG / WebP photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>
                {photoFiles.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {photoFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs"
                      >
                        <span className="truncate max-w-[140px]">{f.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove photo"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {submitting ? 'Uploading & Publishing...' : 'Publish Visit Report'}
              </button>
            </form>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

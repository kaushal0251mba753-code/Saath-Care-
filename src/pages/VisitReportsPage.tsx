import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Star } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  rateVisitReport,
  subscribeParents,
  subscribeVisitReports,
} from '../services/firestoreService';
import type { ParentProfile, VisitReport } from '../types';

export default function VisitReportsPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const role = profile?.role || 'user';

  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [reports, setReports] = useState<VisitReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedParentId, setSelectedParentId] = useState('all');

  const [ratingDrafts, setRatingDrafts] = useState<Record<string, { rating: number; feedback: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsubP = subscribeParents(user.uid, role, setParents);
    const unsubR = subscribeVisitReports(user.uid, role, (list) => {
      setReports(list);
      setLoading(false);
    });
    return () => {
      unsubP();
      unsubR();
    };
  }, [user, role]);

  const filteredReports =
    selectedParentId === 'all'
      ? reports
      : reports.filter((r) => r.parentId === selectedParentId);

  const handleSaveFeedback = async (report: VisitReport) => {
    const draft = ratingDrafts[report.reportId] || {
      rating: report.rating || 5,
      feedback: report.familyFeedback || '',
    };
    if (draft.rating < 1 || draft.rating > 5) {
      showToast('Select a 1 to 5 star rating', 'warning');
      return;
    }
    setSavingId(report.reportId);
    try {
      await rateVisitReport(report.reportId, draft.rating, draft.feedback);
      showToast('Visit feedback saved', 'success');
    } catch {
      showToast('Unable to save feedback', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Visit Reports"
      subtitle="Photo-backed home check-ins, vitals logs, medicine checks, and family ratings."
    >
      {role === 'user' && <EmergencyBanner parents={parents} />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedParentId('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedParentId === 'all'
                ? 'bg-teal-700 text-white'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            All Parents
          </button>
          {parents.map((p) => (
            <button
              key={p.parentId}
              type="button"
              onClick={() => setSelectedParentId(p.parentId)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedParentId === p.parentId
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'}
        </span>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            No visit reports published yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Once your assigned Care Partner completes a home check-in, photos, vitals, and notes will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredReports.map((report) => {
            const draft = ratingDrafts[report.reportId] || {
              rating: report.rating || 0,
              feedback: report.familyFeedback || '',
            };

            return (
              <article
                key={report.reportId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                      <span className="font-mono tabular-nums">{report.visitDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>Care Partner: {report.partnerName || 'Assigned Partner'}</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                      {report.parentName || 'Home Wellness Visit'}
                    </h2>
                  </div>

                  {report.rating > 0 && (
                    <div className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                      <Star className="h-4 w-4 fill-current" />
                      <span>{report.rating}.0 / 5</span>
                    </div>
                  )}
                </div>

                {/* Vitals & Wellbeing Checklist */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-xs">
                  <div>
                    <p className="text-slate-500">BP Reading</p>
                    <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {report.checklist.bpReading || 'Recorded'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Blood Sugar</p>
                    <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {report.checklist.sugarReading || 'Recorded'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Mood & Energy</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {report.checklist.mood}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Medicine Stock</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {report.checklist.medicineCheck}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Home Safety</p>
                    <p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {report.checklist.homeSafety}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {report.notes}
                </p>

                {report.photoUrls && report.photoUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {report.photoUrls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 block"
                      >
                        <ResilientImage
                          src={url}
                          alt={`Visit photo ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </a>
                    ))}
                  </div>
                )}

                {/* Family Rating & Feedback Form */}
                {role === 'user' && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Rate this visit
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setRatingDrafts((prev) => ({
                                ...prev,
                                [report.reportId]: { ...draft, rating: star },
                              }))
                            }
                            className="p-1"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= draft.rating
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={1000}
                        value={draft.feedback}
                        onChange={(e) =>
                          setRatingDrafts((prev) => ({
                            ...prev,
                            [report.reportId]: { ...draft, feedback: e.target.value },
                          }))
                        }
                        placeholder="Leave feedback or instructions for the next visit..."
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                      />
                      <button
                        type="button"
                        disabled={savingId === report.reportId}
                        onClick={() => handleSaveFeedback(report)}
                        className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap disabled:opacity-60"
                      >
                        {savingId === report.reportId ? 'Saving...' : 'Save Feedback'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}

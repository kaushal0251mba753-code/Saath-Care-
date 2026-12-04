import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { ResilientImage } from '../components/ResilientImage';
import { getSharedFamilyLinkById } from '../services/firestoreService';
import type { SharedFamilyLink } from '../types';

export default function SharedFamilyPage() {
  const { shareId } = useParams<{ shareId: string }>();
  const [linkData, setLinkData] = useState<SharedFamilyLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!shareId) {
        setError('Invalid share link.');
        setLoading(false);
        return;
      }
      try {
        const res = await getSharedFamilyLinkById(shareId);
        if (!active) return;
        if (!res || !res.isActive) {
          setError('This shared family view is inactive or no longer available.');
        } else {
          setLinkData(res);
        }
      } catch {
        if (active) setError('This shared family link could not be loaded or has been revoked.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [shareId]);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-12">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-8 w-64 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : error || !linkData ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
            <Lock className="h-8 w-8 text-slate-400 mx-auto" />
            <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
              Shared View Unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-teal-800 dark:text-teal-400 font-medium">
                <ShieldCheck className="h-4 w-4" />
                <span>Shared Family Read-Only Update</span>
                <span aria-hidden="true">·</span>
                <span>{linkData.city || 'Bengaluru'}</span>
              </div>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                Care Reports for {linkData.parentName}
              </h1>
              {linkData.preferredHospital && (
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Preferred Hospital: {linkData.preferredHospital}
                </p>
              )}
            </div>

            {linkData.recentReports.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No completed visit reports have been shared yet.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {linkData.recentReports.map((rep, idx) => (
                  <article
                    key={`${rep.visitDate}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                        <Calendar className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                        <span className="tabular-nums">{rep.visitDate}</span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Care Partner: {rep.partnerName}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-lg border border-slate-200/70 dark:border-slate-800">
                      <div>
                        <span className="text-slate-500">Mood:</span>{' '}
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {rep.mood}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Medicine Stock:</span>{' '}
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {rep.medicineCheck}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span className="text-slate-500">Safety:</span>{' '}
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {rep.homeSafety}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rep.notes}
                    </p>

                    {rep.photoUrls && rep.photoUrls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {rep.photoUrls.map((url, pIdx) => (
                          <div
                            key={pIdx}
                            className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800"
                          >
                            <ResilientImage
                              src={url}
                              alt={`Visit check-in photo ${pIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

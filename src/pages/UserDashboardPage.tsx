import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  subscribeParents,
  subscribeServiceRequests,
  subscribeVisitReports,
  updateUserSubscription,
} from '../services/firestoreService';
import type { ParentProfile, ServiceRequest, SubscriptionPlan, VisitReport } from '../types';

export default function UserDashboardPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [reports, setReports] = useState<VisitReport[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingSub, setUpdatingSub] = useState(false);

  useEffect(() => {
    if (!user) return;
    let pReady = false;
    let rReady = false;
    let reqReady = false;

    const checkDone = () => {
      if (pReady && rReady && reqReady) setLoading(false);
    };

    const unsubP = subscribeParents(user.uid, 'user', (list) => {
      setParents(list);
      pReady = true;
      checkDone();
    });
    const unsubR = subscribeVisitReports(user.uid, 'user', (list) => {
      setReports(list);
      rReady = true;
      checkDone();
    });
    const unsubReq = subscribeServiceRequests(user.uid, 'user', (list) => {
      setRequests(list);
      reqReady = true;
      checkDone();
    });

    return () => {
      unsubP();
      unsubR();
      unsubReq();
    };
  }, [user]);

  const sub = profile?.subscription || {
    plan: 'essential' as SubscriptionPlan,
    status: 'inactive' as const,
    monthlyFeeInr: 3499,
    addons: [] as string[],
  };

  const handlePlanChange = async (
    plan: SubscriptionPlan,
    fee: number,
    status: 'active' | 'paused'
  ) => {
    if (!user) return;
    setUpdatingSub(true);
    try {
      await updateUserSubscription(user.uid, {
        plan,
        status,
        monthlyFeeInr: fee,
        addons: sub.addons || [],
      });
      showToast(
        status === 'active' ? 'Subscription updated' : 'Subscription paused',
        'success'
      );
    } catch {
      showToast('Failed to update subscription', 'error');
    } finally {
      setUpdatingSub(false);
    }
  };

  const handleToggleAddon = async (addon: string) => {
    if (!user) return;
    setUpdatingSub(true);
    const exists = (sub.addons || []).includes(addon);
    const nextAddons = exists
      ? sub.addons.filter((a) => a !== addon)
      : [...(sub.addons || []), addon];
    try {
      await updateUserSubscription(user.uid, {
        ...sub,
        addons: nextAddons,
      });
      showToast(
        exists ? 'Add-on removed' : 'Add-on requested',
        'success',
        exists ? undefined : 'Your Care Coordinator will confirm scheduling.'
      );
    } catch {
      showToast('Could not update add-ons', 'error');
    } finally {
      setUpdatingSub(false);
    }
  };

  const openRequestsCount = requests.filter((r) => r.status !== 'completed').length;

  return (
    <DashboardLayout
      title="Family Care Dashboard"
      subtitle="Monitor your parents’ monthly check-ins, active care requests, and subscription."
    >
      <EmergencyBanner parents={parents} />

      {/* KPI Metrics */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Enrolled Parents
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {parents.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Care Plan Status
            </p>
            <p className="mt-2 font-display text-xl font-bold text-teal-800 dark:text-teal-300 capitalize">
              {sub.status} · ₹{sub.monthlyFeeInr.toLocaleString('en-IN')}/mo
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Visit Reports
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {reports.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Open Service Requests
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              {openRequestsCount}
            </p>
          </div>
        </div>
      )}

      {/* Subscription & Add-on Management */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Subscription & Care Add-Ons
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active plan covers monthly vetted home visits, vitals checks, and emergency desk access.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={updatingSub}
              onClick={() => handlePlanChange('essential', 3499, 'active')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                sub.status === 'active' && sub.plan === 'essential'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Single Parent (₹3,499/mo)
            </button>
            <button
              type="button"
              disabled={updatingSub}
              onClick={() => handlePlanChange('couple', 5499, 'active')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                sub.status === 'active' && sub.plan === 'couple'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Couple Plan (₹5,499/mo)
            </button>
            {sub.status === 'active' && (
              <button
                type="button"
                disabled={updatingSub}
                onClick={() => handlePlanChange(sub.plan, sub.monthlyFeeInr, 'paused')}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Pause Plan
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              id: 'extra_visit',
              label: 'Extra Monthly Home Visit (+₹1,200/mo)',
              desc: 'Adds a second mid-month wellness check-in.',
            },
            {
              id: 'hospital_stay',
              label: 'Hospital Stay Coordination Add-On',
              desc: 'Priority bedside & billing desk coordinator during admissions.',
            },
          ].map((addon) => {
            const active = (sub.addons || []).includes(addon.id);
            return (
              <div
                key={addon.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {addon.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {addon.desc}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={updatingSub}
                  onClick={() => handleToggleAddon(addon.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {active ? 'Included' : 'Add'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column Overview: Parents & Latest Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Parent Profiles
            </h2>
            <Link
              to="/parents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {parents.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No parent profile added yet.
              </p>
              <Link
                to="/parents"
                className="mt-3 inline-block rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Add Parent Profile
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {parents.map((p) => (
                <div key={p.parentId} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {p.name} ({p.age})
                    </p>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{p.city}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Care Partner:{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {p.assignedPartnerName || 'Awaiting assignment'}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Visit Reports
            </h2>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Completed Care Partner visit reports with photos and vitals will appear here.
              </p>
              <Link
                to="/requests"
                className="mt-3 inline-block rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Request a Service
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {reports.slice(0, 3).map((r) => (
                <div key={r.reportId} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {r.parentName || 'Parent Visit'}
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {r.visitDate}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {r.notes}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {r.checklist.mood}
                    </span>
                    {r.rating > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-current" /> {r.rating}/5
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

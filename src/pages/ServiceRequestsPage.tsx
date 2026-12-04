import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createServiceRequest,
  deleteServiceRequest,
  subscribeParents,
  subscribeServiceRequests,
} from '../services/firestoreService';
import type {
  ParentProfile,
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestType,
} from '../types';

const TYPE_LABELS: Record<ServiceRequestType, string> = {
  doctor_escort: 'Doctor Appointment Escort',
  medicine_delivery: 'Medicine Refill Delivery',
  errand: 'Routine Errand / Bank / Lab',
  emergency: 'Urgent Emergency Support',
};

const STATUS_STEPS: ServiceRequestStatus[] = ['pending', 'assigned', 'in_progress', 'completed'];

export default function ServiceRequestsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | ServiceRequestStatus>('all');

  const [parentId, setParentId] = useState('');
  const [type, setType] = useState<ServiceRequestType>('doctor_escort');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubP = subscribeParents(user.uid, 'user', (list) => {
      setParents(list);
      if (list.length > 0 && !parentId) {
        setParentId(list[0].parentId);
      }
    });
    const unsubReq = subscribeServiceRequests(user.uid, 'user', (list) => {
      setRequests(list);
      setLoading(false);
    });
    return () => {
      unsubP();
      unsubReq();
    };
  }, [user, parentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parent = parents.find((p) => p.parentId === parentId) || parents[0];
    if (!parent) {
      showToast('Add a parent profile first', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await createServiceRequest({
        parentId: parent.parentId,
        parentName: parent.name,
        familyUid: user.uid,
        assignedPartnerUid: parent.assignedPartnerUid || '',
        assignedPartnerName: parent.assignedPartnerName || '',
        type,
        title,
        details,
        preferredDate,
      });
      showToast('Service request submitted', 'success');
      setTitle('');
      setDetails('');
      setPreferredDate('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit request.';
      showToast('Submission failed', 'error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered =
    filterStatus === 'all' ? requests : requests.filter((r) => r.status === filterStatus);

  return (
    <DashboardLayout
      title="Service Requests"
      subtitle="Book doctor appointment escorts, medicine refills, and errands with live tracking."
    >
      <EmergencyBanner parents={parents} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Request Form */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            New Care Request
          </h2>
          {parents.length === 0 ? (
            <div className="mt-4 py-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Add a parent profile first so we know where to send your Care Partner.
              </p>
              <Link
                to="/parents"
                className="mt-3 inline-block rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Add Parent Profile
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Parent *
                </label>
                <select
                  value={parentId || parents[0]?.parentId}
                  onChange={(e) => setParentId(e.target.value)}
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
                  Service Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ServiceRequestType)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="doctor_escort">Doctor Appointment Escort</option>
                  <option value="medicine_delivery">Medicine Refill Delivery</option>
                  <option value="errand">Routine Errand / Lab / Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Summary Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cardiology follow-up at Manipal Hospital"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Instructions & Details *
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={1500}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Doctor name, prescription details, pickup time, or lab test instructions..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Service Request'}
              </button>
            </form>
          )}
        </section>

        {/* Request Tracking List */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['all', 'pending', 'assigned', 'in_progress', 'completed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    filterStatus === st
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No service requests match this filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((req) => {
                const currentIdx = STATUS_STEPS.indexOf(req.status);
                return (
                  <div
                    key={req.requestId}
                    className={`rounded-xl border p-5 bg-white dark:bg-slate-900 space-y-3 ${
                      req.type === 'emergency'
                        ? 'border-rose-300 dark:border-rose-800'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {TYPE_LABELS[req.type]}
                          {' · '}
                          {req.parentName}
                          {req.preferredDate ? ` · ${req.preferredDate}` : ''}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                          {req.title}
                        </h3>
                      </div>

                      {req.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => deleteServiceRequest(req.requestId)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          aria-label="Cancel request"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400">{req.details}</p>

                    {/* Live Progress Pipeline */}
                    <div className="pt-2 grid grid-cols-4 gap-2 text-center">
                      {STATUS_STEPS.map((step, idx) => {
                        const reached = idx <= currentIdx;
                        return (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached
                                  ? req.type === 'emergency'
                                    ? 'bg-rose-600'
                                    : 'bg-teal-700'
                                  : 'bg-slate-200 dark:bg-slate-800'
                              }`}
                            />
                            <span
                              className={`block text-[11px] capitalize ${
                                reached
                                  ? 'font-semibold text-slate-900 dark:text-slate-100'
                                  : 'text-slate-400 dark:text-slate-600'
                              }`}
                            >
                              {step.replace('_', ' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

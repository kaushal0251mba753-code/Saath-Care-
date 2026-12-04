import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { ConfirmModal } from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  adminAssignPartnerToParent,
  adminUpdateUserRoleAndStatus,
  subscribeAllUsers,
  subscribeConsultations,
  subscribeParents,
  subscribeServiceRequests,
  subscribeVisitReports,
  updateConsultationStatus,
  updateServiceRequestStatus,
} from '../services/firestoreService';
import type {
  ConsultationLead,
  ConsultationStatus,
  ParentProfile,
  ServiceRequest,
  ServiceRequestStatus,
  UserProfile,
  UserRole,
  VisitReport,
} from '../types';

type AdminTab = 'users' | 'assignments' | 'requests' | 'consultations' | 'reports';

export default function AdminPanelPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [consultations, setConsultations] = useState<ConsultationLead[]>([]);
  const [reports, setReports] = useState<VisitReport[]>([]);
  const [deactivateTarget, setDeactivateTarget] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsubU = subscribeAllUsers(setUsers);
    const unsubP = subscribeParents(user.uid, 'admin', setParents);
    const unsubReq = subscribeServiceRequests(user.uid, 'admin', setRequests);
    const unsubC = subscribeConsultations(setConsultations);
    const unsubR = subscribeVisitReports(user.uid, 'admin', setReports);

    return () => {
      unsubU();
      unsubP();
      unsubReq();
      unsubC();
      unsubR();
    };
  }, [user]);

  const totalFamilies = users.filter((u) => u.role === 'user').length;
  const activeSubscriptions = users.filter(
    (u) => u.subscription?.status === 'active'
  ).length;
  const pendingRequests = requests.filter((r) => r.status !== 'completed').length;
  const ratedReports = reports.filter((r) => r.rating > 0);
  const avgRating =
    ratedReports.length > 0
      ? (ratedReports.reduce((acc, r) => acc + r.rating, 0) / ratedReports.length).toFixed(1)
      : '—';

  const partners = users.filter((u) => u.role === 'partner' && u.isActive);

  const handleRoleChange = async (target: UserProfile, role: UserRole) => {
    try {
      await adminUpdateUserRoleAndStatus(target.uid, { role });
      showToast(`Updated ${target.fullName} to ${role}`, 'success');
    } catch {
      showToast('Failed to update role', 'error');
    }
  };

  const handleToggleActive = async (target: UserProfile, isActive: boolean) => {
    try {
      await adminUpdateUserRoleAndStatus(target.uid, { isActive });
      showToast(
        isActive ? `${target.fullName} activated` : `${target.fullName} deactivated`,
        'info'
      );
      setDeactivateTarget(null);
    } catch {
      showToast('Failed to update account status', 'error');
    }
  };

  const handleAssignPartner = async (parent: ParentProfile, partnerUid: string) => {
    const partner = partners.find((p) => p.uid === partnerUid);
    try {
      await adminAssignPartnerToParent(
        parent.parentId,
        partnerUid,
        partner?.fullName || '',
        parent.familyUid,
        parent.name
      );
      showToast('Care Partner assigned', 'success');
    } catch {
      showToast('Assignment failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Admin Operations Console"
      subtitle="Platform analytics, user & role governance, partner assignments, and emergency monitoring."
    >
      {/* Analytics Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">NRI Families</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {totalFamilies}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">Active Subscriptions</p>
          <p className="mt-2 font-mono text-2xl font-bold text-teal-800 dark:text-teal-300 tabular-nums">
            {activeSubscriptions}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">Open Service / Emergency</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {pendingRequests}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500">Average Visit Rating</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {avgRating} / 5
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'users', label: `Users & Roles (${users.length})` },
            { id: 'assignments', label: `Parent Assignments (${parents.length})` },
            { id: 'requests', label: `Service & Alerts (${requests.length})` },
            { id: 'consultations', label: `Consultations (${consultations.length})` },
            { id: 'reports', label: `Visit Reports (${reports.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-teal-700 text-white'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Users & Roles */}
      {tab === 'users' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{u.fullName}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {u.country || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      disabled={u.uid === user?.uid}
                      onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
                    >
                      <option value="user">Family (user)</option>
                      <option value="partner">Care Partner</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={
                        u.isActive
                          ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                          : 'text-rose-600 dark:text-rose-400 font-medium'
                      }
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.uid !== user?.uid && (
                      <button
                        type="button"
                        onClick={() =>
                          u.isActive
                            ? setDeactivateTarget(u)
                            : handleToggleActive(u, true)
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Parent Assignments */}
      {tab === 'assignments' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Parent</th>
                <th className="px-4 py-3 font-medium">Family</th>
                <th className="px-4 py-3 font-medium">City & Address</th>
                <th className="px-4 py-3 font-medium">Assigned Care Partner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {parents.map((p) => (
                <tr key={p.parentId}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {p.name} ({p.age})
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {p.familyName || p.familyUid}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {p.city} · {p.address}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={p.assignedPartnerUid || ''}
                      onChange={(e) => handleAssignPartner(p, e.target.value)}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {partners.map((partner) => (
                        <option key={partner.uid} value={partner.uid}>
                          {partner.fullName} ({partner.email})
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Service & Emergency Queue */}
      {tab === 'requests' && (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.requestId}
              className={`rounded-xl border p-5 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                req.type === 'emergency'
                  ? 'border-rose-300 dark:border-rose-800'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <p className="text-xs text-slate-500">
                  {req.type.replace('_', ' ')} · {req.parentName}
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{req.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{req.details}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={req.assignedPartnerUid || ''}
                  onChange={(e) => {
                    const partner = partners.find((p) => p.uid === e.target.value);
                    void updateServiceRequestStatus(
                      req.requestId,
                      e.target.value ? 'assigned' : 'pending',
                      e.target.value,
                      partner?.fullName || '',
                      req.familyUid,
                      req.title
                    );
                  }}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Assign partner...</option>
                  {partners.map((p) => (
                    <option key={p.uid} value={p.uid}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
                <select
                  value={req.status}
                  onChange={(e) =>
                    void updateServiceRequestStatus(
                      req.requestId,
                      e.target.value as ServiceRequestStatus,
                      undefined,
                      undefined,
                      req.familyUid,
                      req.title
                    )
                  }
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                >
                  <option value="pending">Pending</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Consultation Leads */}
      {tab === 'consultations' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Lead</th>
                <th className="px-4 py-3 font-medium">WhatsApp & Country</th>
                <th className="px-4 py-3 font-medium">Parent Locality</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {consultations.map((c) => (
                <tr key={c.consultationId}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {c.whatsapp} · {c.country}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {c.parentCity}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
                    {c.notes || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={c.status}
                      onChange={(e) =>
                        void updateConsultationStatus(
                          c.consultationId,
                          e.target.value as ConsultationStatus
                        )
                      }
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 5: Visit Reports Audit */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.reportId}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {r.visitDate} · Parent: {r.parentName} · Partner: {r.partnerName}
                </span>
                <span className="font-mono tabular-nums">
                  {r.rating > 0 ? `Rating: ${r.rating}/5` : 'Unrated'}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.notes}</p>
              {r.familyFeedback && (
                <p className="mt-2 text-xs text-teal-800 dark:text-teal-300">
                  Family Feedback: {r.familyFeedback}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deactivateTarget)}
        variant="warning"
        title="Deactivate User Account?"
        description={`Deactivating ${deactivateTarget?.fullName || 'this account'} will sign them out and block dashboard access until reactivated.`}
        confirmLabel="Deactivate Account"
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={() => {
          if (deactivateTarget) void handleToggleActive(deactivateTarget, false);
        }}
      />
    </DashboardLayout>
  );
}

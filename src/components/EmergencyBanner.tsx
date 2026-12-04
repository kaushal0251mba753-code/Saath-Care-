import { useState } from 'react';
import { PhoneCall, AlertOctagon } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';
import { createServiceRequest } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { ParentProfile } from '../types';

export function EmergencyBanner({ parents }: { parents: ParentProfile[] }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState('');
  const [emergencyNote, setEmergencyNote] = useState('');

  const effectiveParent =
    parents.find((p) => p.parentId === selectedParentId) || parents[0];

  const handleTrigger = async () => {
    if (!user || !effectiveParent) {
      showToast(
        'Add a parent profile first',
        'warning',
        'Please add your parent details so our Bengaluru team knows where to dispatch help.'
      );
      setModalOpen(false);
      return;
    }

    try {
      await createServiceRequest({
        parentId: effectiveParent.parentId,
        parentName: effectiveParent.name,
        familyUid: user.uid,
        assignedPartnerUid: effectiveParent.assignedPartnerUid || '',
        assignedPartnerName: effectiveParent.assignedPartnerName || '',
        type: 'emergency',
        title: `URGENT Emergency Coordination for ${effectiveParent.name}`,
        details:
          emergencyNote.trim() ||
          `Immediate emergency assistance requested for ${effectiveParent.name} at ${effectiveParent.address}. Preferred hospital: ${effectiveParent.preferredHospital || 'Nearest tertiary care hospital'}.`,
        preferredDate: new Date().toISOString().slice(0, 10),
      });
      showToast(
        'Emergency alert dispatched',
        'success',
        'Bengaluru coordination team & your Care Partner have been notified.'
      );
      setEmergencyNote('');
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send emergency alert.';
      showToast('Emergency trigger failed', 'error', msg);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertOctagon className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-rose-950 dark:text-rose-200">
              24/7 Bengaluru Emergency Coordination Line
            </h2>
            <p className="mt-0.5 text-xs text-rose-800 dark:text-rose-300">
              Hotline:{' '}
              <span className="font-mono font-semibold tabular-nums">+91 80 4123 9800</span>
              {' · '}
              Instant escalation dispatches your Care Partner and alerts our hospital desk.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="tel:+918041239800"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950 whitespace-nowrap"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call Desk
          </a>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors whitespace-nowrap"
          >
            Trigger Emergency Alert
          </button>
        </div>
      </div>

      <ConfirmModal
        open={modalOpen}
        variant="danger"
        title="Trigger Emergency Escalation?"
        description={
          effectiveParent
            ? `This immediately logs an urgent alert for ${effectiveParent.name} (${effectiveParent.city}) and notifies your assigned Care Partner and Bengaluru coordination desk.`
            : 'Please add a parent profile before triggering an emergency alert.'
        }
        confirmLabel="Send Emergency Alert"
        onCancel={() => setModalOpen(false)}
        onConfirm={handleTrigger}
      />

      {modalOpen && parents.length > 0 && (
        <div className="sr-only">
          {parents.map((p) => (
            <button key={p.parentId} onClick={() => setSelectedParentId(p.parentId)}>
              {p.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

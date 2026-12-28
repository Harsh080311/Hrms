import React from 'react';

const styles = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PRESENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REMOTE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PROCESSED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  LATE: 'bg-amber-50 text-amber-700 border-amber-200',
  PROBATION: 'bg-amber-50 text-amber-700 border-amber-200',
  ON_LEAVE: 'bg-sky-50 text-sky-700 border-sky-200',
  HALF_DAY: 'bg-sky-50 text-sky-700 border-sky-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  ABSENT: 'bg-rose-50 text-rose-700 border-rose-200',
  TERMINATED: 'bg-rose-50 text-rose-700 border-rose-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  const cls = styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = status.replace(/_/g, ' ');
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {label.toLowerCase()}
    </span>
  );
}

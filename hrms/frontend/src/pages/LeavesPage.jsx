import React, { useEffect, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function LeavesPage() {
  const { isManagerOrAbove } = useAuth();
  const { addToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [types, setTypes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    leaveTypeId: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: '',
  });

  const load = async () => {
    try {
      const [leavesRes, typesRes] = await Promise.all([
        api.get('/leaves'),
        api.get('/leaves/types'),
      ]);
      setLeaves(leavesRes.data);
      setTypes(typesRes.data);
      if (typesRes.data.length > 0 && !form.leaveTypeId) {
        setForm((f) => ({ ...f, leaveTypeId: typesRes.data[0].id }));
      }
    } catch {
      addToast('Failed to load leave requests', 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leaves', {
        ...form,
        leaveTypeId: Number(form.leaveTypeId),
      });
      addToast('Leave request submitted');
      setModalOpen(false);
      setForm((f) => ({ ...f, reason: '' }));
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Submission failed', 'error');
    }
  };

  const handleReview = async (id, status) => {
    try {
      await api.patch(`/leaves/${id}/review`, { status });
      addToast(`Leave request ${status.toLowerCase()}`);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Review failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
          <p className="text-sm text-slate-500 mt-1">Apply for time off and review pending requests.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Apply Leave
        </button>
      </div>

      {/* Leave Type Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {types.map((t) => (
          <div key={t.id} className="rounded-2xl bg-white p-4 border border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.name}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{t.daysPerYear} <span className="text-xs font-medium text-slate-400">days/yr</span></p>
            <p className="mt-1 text-xs text-slate-500">{t.paid ? 'Paid leave' : 'Unpaid'}</p>
          </div>
        ))}
      </div>

      {/* Requests Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">Reason</th>
                <th className="px-5 py-3.5">Status</th>
                {isManagerOrAbove && <th className="px-5 py-3.5 text-right">Review</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaves.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-400">No leave requests yet.</td></tr>
              ) : (
                leaves.map((lr) => (
                  <tr key={lr.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{lr.employeeName}</p>
                      <p className="text-xs text-slate-500">{lr.departmentName || 'General'}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{lr.leaveTypeName}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700">{lr.startDate} → {lr.endDate}</p>
                      <p className="text-xs text-slate-500">{lr.totalDays} day(s)</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 max-w-[200px] truncate">{lr.reason || '—'}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={lr.status} /></td>
                    {isManagerOrAbove && (
                      <td className="px-5 py-3.5 text-right">
                        {lr.status === 'PENDING' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleReview(lr.id, 'APPROVED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleReview(lr.id, 'REJECTED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {lr.approvedByName ? `By ${lr.approvedByName}` : '—'}
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Leave Type *</label>
            <select required value={form.leaveTypeId} onChange={(e) => setForm({ ...form, leaveTypeId: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              {types.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.daysPerYear} days/yr)</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date *</label>
              <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Date *</label>
              <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
            <textarea rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Brief reason for your leave..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
            <button type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

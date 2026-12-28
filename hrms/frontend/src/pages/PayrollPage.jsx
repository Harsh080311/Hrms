import React, { useEffect, useState } from 'react';
import { Wallet, Zap, CheckCircle } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function PayrollPage() {
  const { isHrOrAdmin } = useAuth();
  const { addToast } = useToast();
  const [records, setRecords] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    payPeriodStart: firstDay,
    payPeriodEnd: lastDay,
    bonus: 0,
    currency: 'INR',
  });

  const load = () => {
    api.get('/payroll')
      .then((res) => setRecords(res.data))
      .catch(() => addToast('Failed to load payroll', 'error'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/payroll/generate', {
        ...form,
        bonus: Number(form.bonus || 0),
      });
      addToast(`Generated ${res.data.length} payroll record(s)`);
      setModalOpen(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Generation failed', 'error');
    }
  };

  const markPaid = async (id) => {
    try {
      await api.patch(`/payroll/${id}/status`, { paymentStatus: 'PAID' });
      addToast('Marked as Paid');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const totalNet = records.reduce((sum, r) => sum + Number(r.netPay || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll</h1>
          <p className="text-sm text-slate-500 mt-1">Run monthly payroll, calculate deductions, and track payouts.</p>
        </div>
        {isHrOrAdmin && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
          >
            <Zap className="h-4 w-4" />
            Run Monthly Payroll
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Wallet className="h-4 w-4 text-indigo-500" /> Total Disbursed
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">₹{totalNet.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Payslips</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{records.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Paid Records</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {records.filter((r) => r.paymentStatus === 'PAID').length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Pay Period</th>
                <th className="px-5 py-3.5">Gross</th>
                <th className="px-5 py-3.5">Bonus</th>
                <th className="px-5 py-3.5">Deductions</th>
                <th className="px-5 py-3.5">Net Pay</th>
                <th className="px-5 py-3.5">Status</th>
                {isHrOrAdmin && <th className="px-5 py-3.5 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{p.employeeName}</p>
                    <p className="text-xs text-slate-500">{p.employeeCode}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{p.payPeriodStart} → {p.payPeriodEnd}</td>
                  <td className="px-5 py-3.5 text-slate-700">₹{Number(p.grossPay).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3.5 text-emerald-600">+₹{Number(p.bonus).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3.5 text-rose-600">-₹{Number(p.totalDeductions).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">₹{Number(p.netPay).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={p.paymentStatus} /></td>
                  {isHrOrAdmin && (
                    <td className="px-5 py-3.5 text-right">
                      {p.paymentStatus !== 'PAID' ? (
                        <button
                          onClick={() => markPaid(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Mark Paid
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">{p.paymentDate || 'Paid'}</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Run Monthly Payroll">
        <form onSubmit={handleGenerate} className="space-y-4">
          <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-100">
            Automatically generates payslips for all active employees using their base salary and a standard 15% tax deduction. Existing records for the same period are skipped.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Period Start *</label>
              <input required type="date" value={form.payPeriodStart} onChange={(e) => setForm({ ...form, payPeriodStart: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Period End *</label>
              <input required type="date" value={form.payPeriodEnd} onChange={(e) => setForm({ ...form, payPeriodEnd: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Bonus (₹)</label>
            <input type="number" step="0.01" value={form.bonus} onChange={(e) => setForm({ ...form, bonus: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
            <button type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Generate Payslips</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

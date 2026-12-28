import React, { useEffect, useState } from 'react';
import { Sparkles, Plus, Trash2 } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

export default function HolidaysPage() {
  const { isHrOrAdmin } = useAuth();
  const { addToast } = useToast();
  const [holidays, setHolidays] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    holidayDate: '',
    optional: false,
    description: '',
  });

  const load = () => {
    api.get('/holidays')
      .then((res) => setHolidays(res.data))
      .catch(() => addToast('Failed to load holidays', 'error'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/holidays', form);
      addToast('Holiday added');
      setForm({ name: '', holidayDate: '', optional: false, description: '' });
      setModalOpen(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add holiday', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/holidays/${id}`);
      addToast('Holiday removed');
      load();
    } catch {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Holidays</h1>
          <p className="text-sm text-slate-500 mt-1">Company-wide public and optional holiday calendar.</p>
        </div>
        {isHrOrAdmin && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Add Holiday
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {holidays.map((h) => {
          const dt = new Date(h.holidayDate + 'T00:00:00');
          return (
            <div key={h.id} className="flex items-start gap-4 rounded-2xl bg-white p-5 border border-slate-200 hover:shadow-sm transition">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-amber-50 border border-amber-100 text-amber-700">
                <span className="text-[11px] font-bold uppercase">{dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                <span className="text-xl font-extrabold leading-none">{dt.getDate()}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 truncate">{h.name}</h3>
                  {isHrOrAdmin && (
                    <button onClick={() => handleDelete(h.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{dt.getFullYear()} • {h.optional ? 'Optional' : 'Public Holiday'}</p>
                {h.description && <p className="text-xs text-slate-600 mt-2">{h.description}</p>}
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Holiday">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Holiday Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
            <input required type="date" value={form.holidayDate} onChange={(e) => setForm({ ...form, holidayDate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.optional} onChange={(e) => setForm({ ...form, optional: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600" />
            Optional Holiday
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
            <button type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              <Sparkles className="h-3.5 w-3.5 inline mr-1" /> Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

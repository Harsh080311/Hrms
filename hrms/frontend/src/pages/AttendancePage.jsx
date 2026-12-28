import React, { useEffect, useState } from 'react';
import { Clock, LogIn, LogOut, Calendar } from 'lucide-react';
import api from '../api/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function AttendancePage() {
  const { addToast } = useToast();
  const [todayRecord, setTodayRecord] = useState(null);
  const [records, setRecords] = useState([]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('PRESENT');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [todayRes, listRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/attendance'),
      ]);
      setTodayRecord(todayRes.status === 204 ? null : todayRes.data);
      setRecords(listRes.data);
    } catch {
      addToast('Failed to load attendance', 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleClockIn = async () => {
    setLoading(true);
    try {
      await api.post('/attendance/clock-in', { status, notes });
      addToast('Clocked in successfully!');
      setNotes('');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Clock-in failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClockOut = async () => {
    setLoading(true);
    try {
      await api.post('/attendance/clock-out', { notes });
      addToast('Clocked out successfully!');
      setNotes('');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Clock-out failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fmtTime = (dt) =>
    dt ? new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">Track daily clock-ins, remote work, and total hours.</p>
      </div>

      {/* Clock Widget */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200">
              <Calendar className="h-3.5 w-3.5" />
              Today: {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <h2 className="text-xl font-bold pt-2">
              {todayRecord?.clockOut
                ? 'Shift Completed'
                : todayRecord?.clockIn
                ? 'Currently Clocked In'
                : 'Ready to start your day?'}
            </h2>
            <p className="text-sm text-slate-300">
              In: <strong className="text-white">{fmtTime(todayRecord?.clockIn)}</strong> &nbsp;•&nbsp;
              Out: <strong className="text-white">{fmtTime(todayRecord?.clockOut)}</strong> &nbsp;•&nbsp;
              Hours: <strong className="text-white">{todayRecord?.workHours ?? '—'}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {!todayRecord?.clockIn && (
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="PRESENT" className="text-slate-900">In Office</option>
                <option value="REMOTE" className="text-slate-900">Remote</option>
              </select>
            )}
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note..."
              className="rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            {!todayRecord?.clockIn ? (
              <button
                onClick={handleClockIn}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 transition"
              >
                <LogIn className="h-4 w-4" /> Clock In
              </button>
            ) : !todayRecord?.clockOut ? (
              <button
                onClick={handleClockOut}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-60 transition"
              >
                <LogOut className="h-4 w-4" /> Clock Out
              </button>
            ) : (
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-emerald-300">
                <Clock className="h-4 w-4" /> Done
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">Recent Attendance Logs (Last 14 Days)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Clock In</th>
                <th className="px-5 py-3">Clock Out</th>
                <th className="px-5 py-3">Hours</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-700">{r.attendanceDate}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{r.employeeName}</p>
                    <p className="text-xs text-slate-500">{r.departmentName || 'General'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{fmtTime(r.clockIn)}</td>
                  <td className="px-5 py-3.5 text-slate-700">{fmtTime(r.clockOut)}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{r.workHours ?? '—'}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-3.5 text-slate-500 max-w-[200px] truncate">{r.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

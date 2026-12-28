import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  Clock,
  CalendarDays,
  Wallet,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  const maxHeadcount = Math.max(
    ...(summary?.departmentHeadcount?.map((d) => d.count) || [1]),
    1
  );

  const cards = [
    {
      label: 'Total Employees',
      value: summary?.totalEmployees ?? 0,
      sub: `${summary?.activeEmployees ?? 0} active`,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Present Today',
      value: summary?.presentToday ?? 0,
      sub: 'Checked in / remote',
      icon: Clock,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Leaves',
      value: summary?.pendingLeaves ?? 0,
      sub: 'Awaiting review',
      icon: CalendarDays,
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Latest Payroll',
      value: `₹${Number(summary?.latestPayrollTotal ?? 0).toLocaleString('en-IN')}`,
      sub: `${summary?.departmentCount ?? 0} departments`,
      icon: Wallet,
      accent: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here is a live snapshot of your organization today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/attendance"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition shadow-sm"
          >
            <Clock className="h-4 w-4" />
            Attendance
          </Link>
          <Link
            to="/leaves"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Apply Leave
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs hover:shadow-sm transition"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Department Headcount */}
        <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Department Headcount</h2>
            </div>
            <Link to="/departments" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {(summary?.departmentHeadcount || []).map((dept) => {
              const pct = Math.round((dept.count / maxHeadcount) * 100);
              return (
                <div key={dept.departmentName} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{dept.departmentName}</span>
                    <span className="font-semibold text-slate-900">{dept.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${Math.max(pct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Holidays */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-semibold text-slate-900">Upcoming Holidays</h2>
            </div>
            <Link to="/holidays" className="text-xs font-semibold text-indigo-600 hover:underline">
              Calendar
            </Link>
          </div>
          <div className="space-y-3">
            {(summary?.upcomingHolidays || []).length === 0 ? (
              <p className="text-sm text-slate-400">No upcoming holidays.</p>
            ) : (
              summary.upcomingHolidays.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-bold text-indigo-600">
                    <span>{new Date(h.holidayDate + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}</span>
                    <span className="text-sm text-slate-900 leading-none">{h.holidayDate.slice(8, 10)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{h.name}</p>
                    <p className="text-xs text-slate-500">{h.optional ? 'Optional' : 'Public Holiday'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Leave Requests */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Recent Leave Requests</h2>
          <Link to="/leaves" className="text-xs font-semibold text-indigo-600 hover:underline">
            Manage leaves
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Employee</th>
                <th className="px-6 py-3">Leave Type</th>
                <th className="px-6 py-3">Dates</th>
                <th className="px-6 py-3">Days</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(summary?.recentLeaves || []).map((lr) => (
                <tr key={lr.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-slate-900">{lr.employeeName}</p>
                    <p className="text-xs text-slate-500">{lr.departmentName || 'General'}</p>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700">{lr.leaveTypeName}</td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {lr.startDate} → {lr.endDate}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-slate-800">{lr.totalDays}</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={lr.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

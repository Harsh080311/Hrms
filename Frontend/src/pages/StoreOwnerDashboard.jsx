import React, { useState, useEffect, useCallback } from 'react';
import { Store, Star, Users, MapPin, Mail, Calendar, Search, AlertCircle, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import SortableHeader from '../components/SortableHeader';

export default function StoreOwnerDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  const loadDashboard = useCallback(async () => {
    try {
      const data = await api.getOwnerDashboard({
        search,
        sortBy,
        sortOrder
      });
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load store owner dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">
        Loading store dashboard...
      </div>
    );
  }

  if (!dashboardData?.hasStore) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
            <Store size={28} />
          </div>
          <h2 className="text-xl font-bold text-amber-900">No Store Assigned Yet</h2>
          <p className="text-sm text-amber-800 max-w-md mx-auto">
            Your Store Owner account is active, but you have not yet been assigned to a registered store by the system administrator.
          </p>
        </div>
      </div>
    );
  }

  const { store, averageRating, totalRatings, ratings } = dashboardData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Store Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200/80 rounded-full text-xs font-bold text-amber-800">
            <Store size={13} />
            <span>Managed Storefront</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {store.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Mail size={14} className="text-slate-400" />
              <span>{store.email}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin size={14} className="text-slate-400" />
              <span>{store.address}</span>
            </div>
          </div>
        </div>

        {/* Store Average Rating Banner */}
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white p-5 rounded-2xl shadow-lg shadow-amber-200/60 shrink-0 flex items-center gap-5">
          <div>
            <span className="text-xs font-semibold text-amber-100 uppercase tracking-wider block">
              Average Store Rating
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-4xl font-black">
                {averageRating !== null ? averageRating.toFixed(1) : '—'}
              </span>
              <span className="text-sm text-amber-200 font-semibold">/ 5.0</span>
            </div>
            <div className="mt-1">
              <StarRating value={averageRating || 0} size={16} />
            </div>
          </div>

          <div className="h-14 w-px bg-white/20" />

          <div className="text-center pr-1">
            <span className="text-3xl font-black block leading-none">{totalRatings}</span>
            <span className="text-[11px] text-amber-100 font-medium mt-1 block">Total Reviews</span>
          </div>
        </div>
      </div>

      {/* Ratings Management Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Customer Ratings Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Review individual consumer scores and user feedback submissions for your store.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all shadow-xs"
            />
          </div>
        </div>

        {/* Ratings Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <SortableHeader
                    field="name"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  >
                    Customer Name
                  </SortableHeader>
                  <SortableHeader
                    field="email"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  >
                    Customer Email
                  </SortableHeader>
                  <SortableHeader
                    field="address"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  >
                    Customer Address
                  </SortableHeader>
                  <SortableHeader
                    field="rating"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  >
                    Submitted Rating
                  </SortableHeader>
                  <SortableHeader
                    field="created_at"
                    currentSortBy={sortBy}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  >
                    Date Submitted
                  </SortableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {ratings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-14 text-sm text-slate-500">
                      No ratings submitted yet for your store.
                    </td>
                  </tr>
                ) : (
                  ratings.map((item) => (
                    <tr key={item.ratingId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 text-sm font-bold text-slate-900">
                        {item.user.name}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        {item.user.email}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600 max-w-xs truncate" title={item.user.address}>
                        {item.user.address}
                      </td>
                      <td className="px-4 py-3.5 text-sm">
                        <div className="flex items-center gap-2">
                          <StarRating value={item.rating} size={15} />
                          <span className="text-xs font-bold text-slate-800">{item.rating} / 5</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {item.date ? new Date(item.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : 'Recent'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

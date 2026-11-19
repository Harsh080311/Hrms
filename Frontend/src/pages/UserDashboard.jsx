import React, { useState, useEffect, useCallback } from 'react';
import { Store, Search, Star, MapPin, Mail, Sparkles, Check, Edit3, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import SortableHeader from '../components/SortableHeader';

export default function UserDashboard() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  // Rating Modal / In-line rate state
  const [ratingStore, setRatingStore] = useState(null); // store being rated

  const loadStores = useCallback(async () => {
    try {
      const data = await api.getStores({
        search,
        sortBy,
        sortOrder
      });
      setStores(data.stores);
    } catch (err) {
      console.error('Failed to load stores:', err);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleRateStore = async (storeId, newRating) => {
    try {
      const res = await api.submitStoreRating(storeId, newRating);
      showToast(res.message);
      
      // Update local stores list
      setStores(prev => prev.map(s => {
        if (s.id === storeId) {
          return {
            ...s,
            overallRating: res.overallRating,
            ratingCount: res.ratingCount,
            userSubmittedRating: res.rating
          };
        }
        return s;
      }));
    } catch (err) {
      showToast(err.message || 'Failed to submit rating.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-semibold animate-in slide-in-from-bottom-5">
          <Sparkles size={16} className="text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-indigo-200">
            Consumer Review Platform
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Explore & Review Registered Stores
          </h1>
          <p className="text-sm text-indigo-100 max-w-xl mt-1.5 font-normal">
            Browse verified local stores, inspect average consumer ratings, and submit or modify your own 1 to 5 star ratings.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/20 shrink-0">
          <div className="text-xs text-indigo-200 font-medium">Logged in as:</div>
          <div className="text-base font-bold text-white truncate max-w-[220px]">{user.name}</div>
          <div className="text-xs text-indigo-200/80">{user.email}</div>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 text-slate-400" size={17} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores by Name or Address..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        {search && (
          <button
            onClick={() => setSearch('')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 cursor-pointer"
          >
            Clear Search
          </button>
        )}

        <div className="text-xs font-semibold text-slate-500 px-2 sm:border-l border-slate-200 flex items-center">
          Showing {stores.length} {stores.length === 1 ? 'store' : 'stores'}
        </div>
      </div>

      {/* Stores Table */}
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
                  Store Name
                </SortableHeader>
                <SortableHeader
                  field="address"
                  currentSortBy={sortBy}
                  currentSortOrder={sortOrder}
                  onSort={handleSort}
                >
                  Address
                </SortableHeader>
                <SortableHeader
                  field="overall_rating"
                  currentSortBy={sortBy}
                  currentSortOrder={sortOrder}
                  onSort={handleSort}
                >
                  Overall Rating
                </SortableHeader>
                <SortableHeader
                  field="user_rating"
                  currentSortBy={sortBy}
                  currentSortOrder={sortOrder}
                  onSort={handleSort}
                >
                  Your Rating
                </SortableHeader>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Submit / Modify Rating
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {stores.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-sm text-slate-500">
                    No stores found matching your search.
                  </td>
                </tr>
              ) : (
                stores.map((s) => {
                  const hasRated = s.userSubmittedRating !== null;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-4 text-sm font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <Store size={18} />
                          </div>
                          <div>
                            <div>{s.name}</div>
                            <div className="text-xs text-slate-400 font-normal">{s.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600 max-w-sm">
                        <div className="flex items-start gap-1.5 text-xs text-slate-600">
                          <MapPin size={14} className="shrink-0 text-slate-400 mt-0.5" />
                          <span className="line-clamp-2" title={s.address}>{s.address}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm">
                        <StarRating value={s.overallRating} showLabel count={s.ratingCount} />
                      </td>

                      <td className="px-4 py-4 text-sm">
                        {hasRated ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-200/80 rounded-lg text-xs font-semibold text-indigo-700">
                            <Star size={13} className="text-indigo-600 fill-indigo-600" />
                            <span>Rated {s.userSubmittedRating} / 5</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Not rated yet</span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="bg-slate-50 border border-slate-200 px-2 py-1 rounded-xl">
                            <StarRating
                              value={s.userSubmittedRating || 0}
                              interactive={true}
                              size={18}
                              onChange={(val) => handleRateStore(s.id, val)}
                            />
                          </div>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {hasRated ? 'Modify' : 'Rate'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

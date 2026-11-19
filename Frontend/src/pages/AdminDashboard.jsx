import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, Store, Star, Plus, Search, Filter, Shield, CheckCircle2, 
  AlertCircle, X, MapPin, Mail, Lock, UserCheck, ArrowUpDown 
} from 'lucide-react';
import { api } from '../services/api';
import StarRating from '../components/StarRating';
import SortableHeader from '../components/SortableHeader';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('stores'); // 'stores' | 'users'
  const [loading, setLoading] = useState(true);

  // Stores State
  const [stores, setStores] = useState([]);
  const [storeSearch, setStoreSearch] = useState('');
  const [storeSortBy, setStoreSortBy] = useState('created_at');
  const [storeSortOrder, setStoreSortOrder] = useState('desc');

  // Users State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userSortBy, setUserSortBy] = useState('created_at');
  const [userSortOrder, setUserSortOrder] = useState('desc');

  // Modals
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isAddStoreModalOpen, setIsAddStoreModalOpen] = useState(false);
  const [storeOwners, setStoreOwners] = useState([]);

  // Fetch Stats
  const loadStats = async () => {
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    }
  };

  // Fetch Stores
  const loadStores = useCallback(async () => {
    try {
      const data = await api.getAdminStores({
        search: storeSearch,
        sortBy: storeSortBy,
        sortOrder: storeSortOrder
      });
      setStores(data.stores);
    } catch (err) {
      console.error('Failed to load stores:', err);
    }
  }, [storeSearch, storeSortBy, storeSortOrder]);

  // Fetch Users
  const loadUsers = useCallback(async () => {
    try {
      const data = await api.getAdminUsers({
        search: userSearch,
        role: userRoleFilter,
        sortBy: userSortBy,
        sortOrder: userSortOrder
      });
      setUsers(data.users);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  }, [userSearch, userRoleFilter, userSortBy, userSortOrder]);

  // Load available store owners for store creation
  const loadStoreOwners = async () => {
    try {
      const data = await api.getStoreOwners();
      setStoreOwners(data.storeOwners || []);
    } catch (err) {
      console.error('Failed to load store owners:', err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([loadStats(), loadStores(), loadUsers()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleStoreSort = (field, order) => {
    setStoreSortBy(field);
    setStoreSortOrder(order);
  };

  const handleUserSort = (field, order) => {
    setUserSortBy(field);
    setUserSortOrder(order);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            System Administrator Dashboard
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            Monitor platform metrics, register new stores, and administer user accounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              loadStoreOwners();
              setIsAddStoreModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-indigo-200 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Store</span>
          </button>

          <button
            onClick={() => setIsAddUserModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-slate-200 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Total Users
            </span>
            <span className="text-3xl font-extrabold text-slate-900">
              {stats.totalUsers}
            </span>
            <span className="text-xs text-slate-400 block mt-1">Admin, Owners & Normal Users</span>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users size={26} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Total Stores
            </span>
            <span className="text-3xl font-extrabold text-slate-900">
              {stats.totalStores}
            </span>
            <span className="text-xs text-slate-400 block mt-1">Registered stores on platform</span>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Store size={26} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Submitted Ratings
            </span>
            <span className="text-3xl font-extrabold text-slate-900">
              {stats.totalRatings}
            </span>
            <span className="text-xs text-slate-400 block mt-1">User reviews across all stores</span>
          </div>
          <div className="w-13 h-13 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Star size={26} />
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-6">
          <button
            onClick={() => setActiveTab('stores')}
            className={`pb-4 px-1 text-sm font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'stores'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Store size={18} />
            <span>Stores Directory ({stores.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`pb-4 px-1 text-sm font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users size={18} />
            <span>User Accounts ({users.length})</span>
          </button>
        </div>
      </div>

      {/* STORES TAB CONTENT */}
      {activeTab === 'stores' && (
        <div className="space-y-4">
          {/* Store Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                value={storeSearch}
                onChange={(e) => setStoreSearch(e.target.value)}
                placeholder="Search stores by Name, Email, or Address..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            {storeSearch && (
              <button
                onClick={() => setStoreSearch('')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 cursor-pointer"
              >
                Clear Search
              </button>
            )}
          </div>

          {/* Stores Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <SortableHeader
                      field="name"
                      currentSortBy={storeSortBy}
                      currentSortOrder={storeSortOrder}
                      onSort={handleStoreSort}
                    >
                      Store Name
                    </SortableHeader>
                    <SortableHeader
                      field="email"
                      currentSortBy={storeSortBy}
                      currentSortOrder={storeSortOrder}
                      onSort={handleStoreSort}
                    >
                      Store Email
                    </SortableHeader>
                    <SortableHeader
                      field="address"
                      currentSortBy={storeSortBy}
                      currentSortOrder={storeSortOrder}
                      onSort={handleStoreSort}
                    >
                      Address
                    </SortableHeader>
                    <SortableHeader
                      field="rating"
                      currentSortBy={storeSortBy}
                      currentSortOrder={storeSortOrder}
                      onSort={handleStoreSort}
                    >
                      Overall Rating
                    </SortableHeader>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Assigned Owner
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {stores.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-sm text-slate-500">
                        No stores found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    stores.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3.5 text-sm font-bold text-slate-900">
                          {s.name}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-600">
                          {s.email}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-600 max-w-xs truncate" title={s.address}>
                          {s.address}
                        </td>
                        <td className="px-4 py-3.5 text-sm">
                          <StarRating value={s.rating} showLabel count={s.ratingCount} />
                        </td>
                        <td className="px-4 py-3.5 text-sm">
                          {s.owner ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md" title={s.owner.email}>
                              <UserCheck size={12} className="text-amber-600" />
                              <span>{s.owner.name}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB CONTENT */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* User Filters: Search + Role Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by Name, Email, or Address..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="text-slate-400 shrink-0" />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">System Administrator</option>
                <option value="STORE_OWNER">Store Owner</option>
                <option value="USER">Normal User</option>
              </select>

              {(userSearch || userRoleFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setUserSearch('');
                    setUserRoleFilter('ALL');
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1.5 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <SortableHeader
                      field="name"
                      currentSortBy={userSortBy}
                      currentSortOrder={userSortOrder}
                      onSort={handleUserSort}
                    >
                      User Name
                    </SortableHeader>
                    <SortableHeader
                      field="email"
                      currentSortBy={userSortBy}
                      currentSortOrder={userSortOrder}
                      onSort={handleUserSort}
                    >
                      Email Address
                    </SortableHeader>
                    <SortableHeader
                      field="address"
                      currentSortBy={userSortBy}
                      currentSortOrder={userSortOrder}
                      onSort={handleUserSort}
                    >
                      Address
                    </SortableHeader>
                    <SortableHeader
                      field="role"
                      currentSortBy={userSortBy}
                      currentSortOrder={userSortOrder}
                      onSort={handleUserSort}
                    >
                      Role
                    </SortableHeader>
                    <SortableHeader
                      field="rating"
                      currentSortBy={userSortBy}
                      currentSortOrder={userSortOrder}
                      onSort={handleUserSort}
                    >
                      Store Owner Rating
                    </SortableHeader>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-sm text-slate-500">
                        No users found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const roleBadge = {
                        ADMIN: { label: 'Admin', color: 'bg-purple-100 text-purple-700 border-purple-200' },
                        STORE_OWNER: { label: 'Store Owner', color: 'bg-amber-100 text-amber-800 border-amber-200' },
                        USER: { label: 'Normal User', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
                      }[u.role] || { label: u.role, color: 'bg-slate-100 text-slate-700' };

                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5 text-sm font-bold text-slate-900">
                            {u.name}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600">
                            {u.email}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600 max-w-xs truncate" title={u.address}>
                            {u.address}
                          </td>
                          <td className="px-4 py-3.5 text-sm">
                            <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${roleBadge.color}`}>
                              {roleBadge.label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-sm">
                            {u.role === 'STORE_OWNER' ? (
                              u.rating !== null ? (
                                <div>
                                  <StarRating value={u.rating} showLabel />
                                  {u.store && (
                                    <span className="text-[11px] text-slate-400 block truncate max-w-[140px]">
                                      {u.store.name}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400 italic">No ratings yet</span>
                              )
                            ) : (
                              <span className="text-xs text-slate-300 font-mono">—</span>
                            )}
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
      )}

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <AddUserModal
          isOpen={isAddUserModalOpen}
          onClose={() => setIsAddUserModalOpen(false)}
          onSuccess={() => {
            loadUsers();
            loadStats();
          }}
        />
      )}

      {/* Add Store Modal */}
      {isAddStoreModalOpen && (
        <AddStoreModal
          isOpen={isAddStoreModalOpen}
          storeOwners={storeOwners}
          onClose={() => setIsAddStoreModalOpen(false)}
          onSuccess={() => {
            loadStores();
            loadStats();
          }}
        />
      )}
    </div>
  );
}

// Sub-component: Add User Modal (Admin can add Normal User, Admin, or Store Owner)
function AddUserModal({ isOpen, onClose, onSuccess }) {
  const [role, setRole] = useState('USER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const isNameValid = name.trim().length >= 20 && name.trim().length <= 60;
  const isAddressValid = address.trim().length > 0 && address.trim().length <= 400;
  const isPasswordLength = password.length >= 8 && password.length <= 16;
  const isPasswordUpper = /[A-Z]/.test(password);
  const isPasswordSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const isPasswordValid = isPasswordLength && isPasswordUpper && isPasswordSpecial;
  const isValid = isNameValid && isAddressValid && isPasswordValid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});

    if (!isValid) {
      setError('Please resolve all validation rules.');
      return;
    }

    setLoading(true);
    try {
      await api.createAdminUser({ role, name, email, password, address });
      onSuccess();
      onClose();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setError(err.message || 'Failed to create user.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <Users className="text-indigo-600" size={20} />
            <span>Add New User</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              User Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'USER', label: 'Normal User' },
                { id: 'ADMIN', label: 'Admin User' },
                { id: 'STORE_OWNER', label: 'Store Owner' }
              ].map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    role === r.id
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Full Name
              </label>
              <span className={`text-[11px] font-semibold ${isNameValid ? 'text-emerald-600' : 'text-amber-600'}`}>
                {name.trim().length}/60 chars (Min 20 required)
              </span>
            </div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Christopher James Vance"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.name ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.email ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Physical Address
              </label>
              <span className="text-[11px] text-slate-400">{address.trim().length}/400 max</span>
            </div>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter user's address"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                errors.address ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Initial Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8-16 chars, 1 uppercase, 1 special character"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.password ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
            <span className="font-semibold text-slate-600">Password Checklist:</span>
            <div className={`flex items-center gap-1.5 ${isPasswordLength ? 'text-emerald-600' : 'text-slate-400'}`}>
              <CheckCircle2 size={12} />
              <span>8-16 characters ({password.length}/16)</span>
            </div>
            <div className={`flex items-center gap-1.5 ${isPasswordUpper ? 'text-emerald-600' : 'text-slate-400'}`}>
              <CheckCircle2 size={12} />
              <span>At least one uppercase letter (A-Z)</span>
            </div>
            <div className={`flex items-center gap-1.5 ${isPasswordSpecial ? 'text-emerald-600' : 'text-slate-400'}`}>
              <CheckCircle2 size={12} />
              <span>At least one special character</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || loading}
              className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-200"
            >
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Sub-component: Add Store Modal
function AddStoreModal({ isOpen, onClose, onSuccess, storeOwners }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});
    setLoading(true);

    try {
      await api.createAdminStore({
        name,
        email,
        address,
        ownerId: ownerId ? parseInt(ownerId, 10) : null
      });
      onSuccess();
      onClose();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setError(err.message || 'Failed to create store.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <Store className="text-indigo-600" size={20} />
            <span>Add New Store</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Evergreen Organic Market"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.name ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Store Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@evergreenmarket.com"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.email ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Store Address
              </label>
              <span className="text-[11px] text-slate-400">{address.trim().length}/400 max</span>
            </div>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter store's physical street address"
              className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                errors.address ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Assign Store Owner (Optional)
            </label>
            <select
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- No Owner Assigned (Unassigned) --</option>
              {storeOwners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email}) {owner.assigned_store_name ? `[Current: ${owner.assigned_store_name}]` : '[Unassigned]'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-200"
            >
              {loading ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

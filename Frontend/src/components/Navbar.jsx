import React, { useState } from 'react';
import { Store, User, LogOut, KeyRound, Shield, Store as StoreIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (!user) return null;

  const roleConfig = {
    ADMIN: { label: 'Administrator', bg: 'bg-purple-100 text-purple-700 border-purple-200', icon: Shield },
    STORE_OWNER: { label: 'Store Owner', bg: 'bg-amber-100 text-amber-800 border-amber-200', icon: StoreIcon },
    USER: { label: 'Normal User', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: User }
  }[user.role] || { label: user.role, bg: 'bg-slate-100 text-slate-700 border-slate-200', icon: User };

  const RoleIcon = roleConfig.icon;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Store size={22} className="stroke-[2.2]" />
            </div>
            <div>
              <span className="text-lg font-bold text-slate-900 tracking-tight block leading-tight">
                Store<span className="text-indigo-600">Rate</span>
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
                Evaluation & Ratings Platform
              </span>
            </div>
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3">
            {/* Role Badge */}
            <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${roleConfig.bg}`}>
              <RoleIcon size={13} />
              <span>{roleConfig.label}</span>
            </div>

            {/* User Info */}
            <div className="text-right hidden md:block">
              <div className="text-sm font-bold text-slate-800 truncate max-w-[200px]" title={user.name}>
                {user.name}
              </div>
              <div className="text-xs text-slate-500 truncate max-w-[200px]" title={user.email}>
                {user.email}
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200 hidden sm:block mx-1" />

            {/* Change Password Button */}
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Change your password"
            >
              <KeyRound size={14} className="text-slate-500" />
              <span className="hidden sm:inline">Change Password</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
              title="Log out of system"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
}

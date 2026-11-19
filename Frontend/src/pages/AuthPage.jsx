import React, { useState } from 'react';
import { Store, Lock, Mail, User, MapPin, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Validation rules for Registration
  const isNameValid = regName.trim().length >= 20 && regName.trim().length <= 60;
  const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(regEmail.trim());
  const isAddressValid = regAddress.trim().length > 0 && regAddress.trim().length <= 400;
  const isPasswordLength = regPassword.length >= 8 && regPassword.length <= 16;
  const isPasswordUpper = /[A-Z]/.test(regPassword);
  const isPasswordSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(regPassword);
  const isPasswordValid = isPasswordLength && isPasswordUpper && isPasswordSpecial;
  const isRegisterFormValid = isNameValid && isEmailValid && isAddressValid && isPasswordValid;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      await login(loginEmail, loginPassword);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!isRegisterFormValid) {
      setError('Please resolve all validation requirements before registering.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: regName,
        email: regEmail,
        address: regAddress,
        password: regPassword
      });
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (email, password = 'Admin@12345') => {
    setActiveTab('login');
    setLoginEmail(email);
    setLoginPassword(password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-300">
            <Store size={32} className="stroke-[2.2]" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Store<span className="text-indigo-600">Rate</span> Portal
        </h2>
        <p className="mt-1 text-center text-sm text-slate-500 font-medium">
          Store Ratings & Management Challenge Application
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl px-4">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-100">
          {/* Navigation Tabs */}
          <div className="flex p-1 mb-6 bg-slate-100 rounded-xl">
            <button
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In (All Roles)
            </button>
            <button
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Normal User Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm flex items-center gap-2.5">
              <AlertCircle size={18} className="shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl text-white font-bold text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 shadow-md shadow-indigo-200 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? 'Authenticating...' : 'Sign In to Platform'}
                <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            /* Register Form (Normal Users) */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Full Name
                  </label>
                  <span className={`text-[11px] font-semibold ${
                    regName.trim().length >= 20 && regName.trim().length <= 60 
                      ? 'text-emerald-600' 
                      : 'text-amber-600'
                  }`}>
                    {regName.trim().length}/60 chars (Min 20 required)
                  </span>
                </div>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Alexander Montgomery Smith"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      fieldErrors.name ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. user@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      fieldErrors.email ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Address
                  </label>
                  <span className={`text-[11px] font-semibold ${
                    regAddress.trim().length <= 400 ? 'text-slate-500' : 'text-rose-600'
                  }`}>
                    {regAddress.trim().length}/400 chars max
                  </span>
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <textarea
                    rows={2}
                    required
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Enter full physical residential address"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none ${
                      fieldErrors.address ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 text-slate-400" size={17} />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create strong password"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                      fieldErrors.password ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>
                )}
              </div>

              {/* Password Checklist */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
                <span className="font-semibold text-slate-600 block">Password Requirements:</span>
                <div className={`flex items-center gap-1.5 ${isPasswordLength ? 'text-emerald-600' : 'text-slate-400'}`}>
                  <CheckCircle2 size={12} />
                  <span>8-16 characters ({regPassword.length}/16)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${isPasswordUpper ? 'text-emerald-600' : 'text-slate-400'}`}>
                  <CheckCircle2 size={12} />
                  <span>At least one uppercase letter (A-Z)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${isPasswordSpecial ? 'text-emerald-600' : 'text-slate-400'}`}>
                  <CheckCircle2 size={12} />
                  <span>At least one special character (!@#$%^&*...)</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={!isRegisterFormValid || loading}
                className="w-full mt-2 py-3 px-4 rounded-xl text-white font-bold text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? 'Creating Account...' : 'Complete Registration'}
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          {/* Quick Demo Credentials Box */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 mb-2.5 text-slate-700 font-bold text-xs uppercase tracking-wider">
              <Sparkles size={14} className="text-amber-500" />
              <span>One-Click Demo Test Accounts:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillDemoCredentials('admin@storerate.com')}
                className="p-2.5 text-left bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 rounded-xl transition-all cursor-pointer"
              >
                <div className="font-bold flex items-center justify-between">
                  <span>System Admin</span>
                  <span className="text-[10px] bg-purple-200/80 px-1.5 py-0.5 rounded text-purple-800">Admin</span>
                </div>
                <div className="text-[11px] text-purple-700/80 truncate">admin@storerate.com</div>
              </button>

              <button
                type="button"
                onClick={() => fillDemoCredentials('benjamin.owner@storerate.com')}
                className="p-2.5 text-left bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl transition-all cursor-pointer"
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Store Owner (Benjamin)</span>
                  <span className="text-[10px] bg-amber-200/80 px-1.5 py-0.5 rounded text-amber-800">Owner</span>
                </div>
                <div className="text-[11px] text-amber-700/80 truncate">benjamin.owner@storerate.com</div>
              </button>

              <button
                type="button"
                onClick={() => fillDemoCredentials('clara.owner@storerate.com')}
                className="p-2.5 text-left bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl transition-all cursor-pointer"
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Store Owner (Clara)</span>
                  <span className="text-[10px] bg-amber-200/80 px-1.5 py-0.5 rounded text-amber-800">Owner</span>
                </div>
                <div className="text-[11px] text-amber-700/80 truncate">clara.owner@storerate.com</div>
              </button>

              <button
                type="button"
                onClick={() => fillDemoCredentials('alexander.user@storerate.com')}
                className="p-2.5 text-left bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl transition-all cursor-pointer"
              >
                <div className="font-bold flex items-center justify-between">
                  <span>Normal User (Alexander)</span>
                  <span className="text-[10px] bg-emerald-200/80 px-1.5 py-0.5 rounded text-emerald-800">User</span>
                </div>
                <div className="text-[11px] text-emerald-700/80 truncate">alexander.user@storerate.com</div>
              </button>
            </div>
            <div className="mt-2 text-center text-[11px] text-slate-400">
              Default password for all demo accounts: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-mono font-bold">Admin@12345</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

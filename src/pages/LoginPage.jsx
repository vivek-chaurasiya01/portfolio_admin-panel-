import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, checking, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/';

  if (!checking && isAuthenticated) {
    return <Navigate to={from === '/login' ? '/' : from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter Email and Password');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back! Login successful');
      navigate(from === '/login' ? '/' : from, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Invalid login credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[5px] border border-slate-200/90 shadow-lg p-6 sm:p-8 space-y-6">
        {/* Brand Logo */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png?v=3"
              alt="Vivek Chaurasiya"
              className="h-14 w-auto object-contain select-none"
            />
            <div className="text-left leading-tight">
              <div className="text-lg font-extrabold text-slate-900">
                Vivek <span className="text-emerald-600">Chaurasiya</span>
              </div>
              <div className="text-[11px] font-code font-semibold uppercase tracking-wider text-slate-400">
                MERN Stack Developer
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Panel</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Sign in with your administrator credentials to access the dashboard.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="demo@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer disabled:opacity-60 transition-colors"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

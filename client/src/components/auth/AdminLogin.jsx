import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, Shield, AlertCircle, ArrowRight, LayoutDashboard, Database } from 'lucide-react';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const result = await adminLogin(formData.email, formData.password);

      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.message || 'Admin login failed');
      }
    } catch (error) {
      setError('Server error. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Panel - Visual */}
      <div className="hidden lg:flex w-1/2 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-950 to-slate-950 z-0"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>

        <div className="relative z-10 text-white max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Shield size={14} /> System Administration
          </div>
          <h1 className="text-5xl font-black mb-6 leading-tight">Command<br />Center.</h1>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            Centralized control for city operations, user management, and system-wide analytics.
          </p>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:border-blue-500/30 transition-colors">
              <LayoutDashboard className="w-8 h-8 text-blue-500 mb-3" />
              <p className="text-sm font-bold text-slate-300">Overview</p>
              <p className="text-xs text-slate-500">Real-time stats</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:border-blue-500/30 transition-colors">
              <Database className="w-8 h-8 text-indigo-500 mb-3" />
              <p className="text-sm font-bold text-slate-300">Data Control</p>
              <p className="text-xs text-slate-500">Full Access</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-24 bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-900 font-black text-xl mb-8">
              <Shield className="fill-slate-900 text-white" /> Quick Fix
            </Link>
            <h2 className="text-3xl font-bold text-slate-900">Admin Portal</h2>
            <p className="mt-2 text-slate-500">
              Restricted access. Super Admins only.
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleAdminLogin}>
            {error && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 animate-shake">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Admin Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                  </div>
                  <input
                    name="email"
                    type="email"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-900 transition-all bg-slate-50 focus:bg-white"
                    placeholder="admin@system.gov"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-900 transition-all bg-slate-50 focus:bg-white"
                    placeholder="Enter admin password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-slate-900 focus:ring-slate-500 border-slate-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                  Remember me
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-slate-900/30 hover:shadow-slate-900/50 hover:-translate-y-0.5"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Access Dashboard <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

            <p className="text-center text-sm text-slate-500">
              <Link to="/login" className="font-bold text-slate-400 hover:text-slate-600 transition-colors">
                ← Back to standard login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

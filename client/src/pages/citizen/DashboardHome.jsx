import React, { useState, useEffect } from 'react';
import {
    FilePlus, ListChecks, ShieldAlert, Phone,
    Clock, CheckCircle, AlertCircle, TrendingUp,
    FileText, Zap, ArrowRight, Shield, Activity,
    MapPin, ChevronRight, Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

// ──────────────────────────────────────────────────────────
// Sub-components (defined outside to prevent focus loss)
// ──────────────────────────────────────────────────────────

const StatCard = ({ label, value, icon: Icon, gradient, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay }}
        className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-lg ${gradient}`}
    >
        <div className="absolute inset-0 opacity-10">
            <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white" />
            <div className="absolute -right-2 -bottom-6 w-16 h-16 rounded-full bg-white" />
        </div>
        <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">{label}</span>
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                    <Icon size={17} className="text-white" />
                </div>
            </div>
            <p className="text-4xl font-black">{value}</p>
        </div>
    </motion.div>
);

const QuickAction = ({ title, subtitle, icon: Icon, to, gradient, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay }}
    >
        <Link
            to={to}
            className="group relative flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
        >
            <div className={`w-12 h-12 flex-shrink-0 rounded-xl ${gradient} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200`}>
                <Icon size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 text-sm">{title}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
            </div>
            <div className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors flex-shrink-0">
                <ArrowRight size={14} className="text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </div>
        </Link>
    </motion.div>
);

const ActivityItem = ({ status, title, time, city }) => {
    const statusConfig = {
        Pending: { color: 'bg-amber-400', text: 'text-amber-700', bg: 'bg-amber-50', label: 'Pending' },
        Assigned: { color: 'bg-blue-400', text: 'text-blue-700', bg: 'bg-blue-50', label: 'Assigned' },
        'In Progress': { color: 'bg-indigo-400', text: 'text-indigo-700', bg: 'bg-indigo-50', label: 'In Progress' },
        Resolved: { color: 'bg-emerald-400', text: 'text-emerald-700', bg: 'bg-emerald-50', label: 'Resolved' },
    };
    const cfg = statusConfig[status] || statusConfig['Pending'];

    return (
        <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${cfg.color}`} />
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{title}</p>
                <div className="flex items-center gap-2 mt-1">
                    {city && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                            <MapPin size={10} /> {city}
                        </span>
                    )}
                    <span className="text-xs text-slate-400">{time}</span>
                </div>
            </div>
            <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                {cfg.label}
            </span>
        </div>
    );
};

// ──────────────────────────────────────────────────────────
// Main Dashboard
// ──────────────────────────────────────────────────────────

const DashboardHome = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ pending: 0, inProgress: 0, resolved: 0, sos: 0 });
    const [recentComplaints, setRecentComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            if (!token) return;

            const [sosRes, complaintsRes] = await Promise.allSettled([
                fetch('/api/sos/history', { headers: { Authorization: `Bearer ${token}` } }),
                fetch('/api/complaints/my', { headers: { Authorization: `Bearer ${token}` } }),
            ]);

            let sosCount = 0;
            if (sosRes.status === 'fulfilled' && sosRes.value.ok) {
                const d = await sosRes.value.json();
                sosCount = Array.isArray(d) ? d.length : 0;
            }

            let pending = 0, inProgress = 0, resolved = 0, recent = [];
            if (complaintsRes.status === 'fulfilled' && complaintsRes.value.ok) {
                const complaints = await complaintsRes.value.json();
                if (Array.isArray(complaints)) {
                    pending = complaints.filter(c => c.status === 'Pending').length;
                    inProgress = complaints.filter(c => ['Assigned', 'In Progress'].includes(c.status)).length;
                    resolved = complaints.filter(c => c.status === 'Resolved').length;
                    recent = [...complaints]
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .slice(0, 5);
                }
            }

            setStats({ pending, inProgress, resolved, sos: sosCount });
            setRecentComplaints(recent);
        } catch (e) {
            console.error('Dashboard fetch error:', e);
        } finally {
            setLoading(false);
        }
    };

    const total = stats.pending + stats.inProgress + stats.resolved;
    const resolvedPct = total > 0 ? Math.round((stats.resolved / total) * 100) : 0;

    const hour = new Date().getHours();
   const greeting = hour < 12 ? '🌤️ Good morning' : hour < 17 ? '☀️ Good afternoon' : '🌙 Good evening';

    return (
        <div className="space-y-6 pb-10">

            {/* ── Hero greeting banner ── */}
            <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-6 text-white shadow-xl"
            >
                {/* decorative blobs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3 blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-20 w-40 h-40 bg-violet-400/10 rounded-full translate-y-1/2 blur-xl pointer-events-none" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <p className="text-indigo-200 text-sm font-medium mb-1">{greeting}</p>
                        <h2 className="text-2xl sm:text-3xl font-black">
                            {user?.name?.split(' ')[0] || 'Citizen'} 👋
                        </h2>
                        <p className="text-indigo-200 text-sm mt-2 max-w-sm">
                            {total > 0
                                ? `You have ${stats.pending} pending complaint${stats.pending !== 1 ? 's' : ''} · ${resolvedPct}% resolved`
                                : 'Welcome to QuickFix. Report issues in your area and track their resolution.'}
                        </p>
                    </div>
                    <div className="flex gap-3 flex-shrink-0">
                        <Link
                            to="/citizen/raise-complaint"
                            className="flex items-center gap-2 px-4 py-2.5 bg-white text-indigo-700 rounded-xl font-bold text-sm shadow-lg hover:bg-indigo-50 transition-colors"
                        >
                            <FilePlus size={16} /> Report Issue
                        </Link>
                        <Link
                            to="/citizen/sos"
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-500 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-red-600 transition-colors"
                        >
                            <Zap size={16} /> SOS
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Complaints" value={total} icon={FileText} gradient="bg-gradient-to-br from-indigo-500 to-indigo-700" delay={0.05} />
                <StatCard label="Pending" value={stats.pending} icon={Clock} gradient="bg-gradient-to-br from-amber-400 to-orange-500" delay={0.10} />
                <StatCard label="In Progress" value={stats.inProgress} icon={Activity} gradient="bg-gradient-to-br from-blue-500 to-cyan-600" delay={0.15} />
                <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle} gradient="bg-gradient-to-br from-emerald-500 to-teal-600" delay={0.20} />
            </div>

            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Quick Actions */}
                <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
                >
                    <div className="px-5 pt-5 pb-3 border-b border-slate-50">
                        <h3 className="font-extrabold text-slate-900">Quick Actions</h3>
                        <p className="text-xs text-slate-400 mt-0.5">What would you like to do?</p>
                    </div>
                    <div className="p-4 space-y-3">
                        <QuickAction
                            title="Raise Complaint" subtitle="Report a civic issue"
                            icon={FilePlus} to="/citizen/raise-complaint"
                            gradient="bg-gradient-to-br from-indigo-500 to-indigo-700"
                            delay={0.25}
                        />
                        <QuickAction
                            title="Track Complaints" subtitle="Check status of your reports"
                            icon={ListChecks} to="/citizen/track-complaints"
                            gradient="bg-gradient-to-br from-blue-500 to-cyan-600"
                            delay={0.30}
                        />
                        <QuickAction
                            title="Emergency Contacts" subtitle="View local emergency numbers"
                            icon={Phone} to="/citizen/emergency-contacts"
                            gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
                            delay={0.35}
                        />
                        <QuickAction
                            title="Women Safety SOS" subtitle="Send emergency alert instantly"
                            icon={ShieldAlert} to="/citizen/sos"
                            gradient="bg-gradient-to-br from-red-500 to-rose-600"
                            delay={0.40}
                        />
                    </div>
                </motion.div>

                {/* Recent Activity + Progress */}
                <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 }}
                    className="lg:col-span-2 space-y-5"
                >
                    {/* Resolution Progress */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="font-extrabold text-slate-900">Complaint Progress</h3>
                                <p className="text-xs text-slate-400 mt-0.5">{total} total complaints tracked</p>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-xl">
                                <TrendingUp size={13} className="text-emerald-600" />
                                <span className="text-xs font-bold text-emerald-700">{resolvedPct}% resolved</span>
                            </div>
                        </div>

                        {/* Progress bar breakdown */}
                        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex gap-0.5 mb-4">
                            {stats.resolved > 0 && (
                                <div
                                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-l-full transition-all duration-700"
                                    style={{ width: `${total > 0 ? (stats.resolved / total) * 100 : 0}%` }}
                                />
                            )}
                            {stats.inProgress > 0 && (
                                <div
                                    className="h-full bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-700"
                                    style={{ width: `${total > 0 ? (stats.inProgress / total) * 100 : 0}%` }}
                                />
                            )}
                            {stats.pending > 0 && (
                                <div
                                    className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-r-full transition-all duration-700"
                                    style={{ width: `${total > 0 ? (stats.pending / total) * 100 : 0}%` }}
                                />
                            )}
                        </div>

                        <div className="flex gap-4 flex-wrap">
                            {[
                                { label: 'Resolved', count: stats.resolved, color: 'bg-emerald-400' },
                                { label: 'In Progress', count: stats.inProgress, color: 'bg-blue-400' },
                                { label: 'Pending', count: stats.pending, color: 'bg-amber-400' },
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-1.5">
                                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.color}`} />
                                    <span className="text-xs text-slate-500">{item.label}</span>
                                    <span className="text-xs font-bold text-slate-800">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Complaints */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-5 pt-5 pb-3 border-b border-slate-50 flex items-center justify-between">
                            <div>
                                <h3 className="font-extrabold text-slate-900">Recent Complaints</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Your 5 most recent reports</p>
                            </div>
                            <Link
                                to="/citizen/track-complaints"
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                            >
                                View all <ChevronRight size={12} />
                            </Link>
                        </div>
                        <div className="px-5 py-2">
                            {loading ? (
                                <div className="py-8 text-center">
                                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                    <p className="text-xs text-slate-400">Loading complaints…</p>
                                </div>
                            ) : recentComplaints.length > 0 ? (
                                recentComplaints.map(c => (
                                    <ActivityItem
                                        key={c._id}
                                        status={c.status}
                                        title={c.title || c.category || 'Complaint'}
                                        city={c.city}
                                        time={new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    />
                                ))
                            ) : (
                                <div className="py-10 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-3">
                                        <FileText size={24} className="text-indigo-400" />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-700">No complaints yet</p>
                                    <p className="text-xs text-slate-400 mt-1 mb-4">Report your first civic issue today.</p>
                                    <Link
                                        to="/citizen/raise-complaint"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
                                    >
                                        <FilePlus size={14} /> Raise Complaint
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* ── Emergency SOS Banner ── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.45 }}
            >
                <Link
                    to="/citizen/sos"
                    className="group flex items-center justify-between gap-4 p-5 bg-gradient-to-r from-red-500 to-rose-600 rounded-2xl text-white shadow-xl hover:shadow-red-200 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                            <ShieldAlert size={24} className="text-white" />
                        </div>
                        <div>
                            <p className="font-extrabold text-lg leading-none">Women Safety SOS</p>
                            <p className="text-red-100 text-sm mt-1">In danger? Tap to send an emergency alert instantly.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="hidden sm:block text-sm font-bold">Activate SOS</span>
                        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                            <ArrowRight size={18} />
                        </div>
                    </div>
                </Link>
            </motion.div>
        </div>
    );
};

export default DashboardHome;

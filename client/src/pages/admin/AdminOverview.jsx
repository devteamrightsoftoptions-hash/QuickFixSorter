import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
    Users, Shield, FileText, AlertTriangle, TrendingUp, Activity,
    CheckCircle, Clock, RefreshCw, ArrowRight, Building2, Tag,
    Star, BarChart2, Zap, MapPin, ChevronRight
} from 'lucide-react';

const getToken = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return userInfo.token;
};

const StatCard = ({ icon: Icon, label, value, sub, subColor = 'text-slate-500', gradient, loading }) => (
    <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg ${gradient}`}>
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
        <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white/10" />
        <div className="relative z-10 flex items-start justify-between">
            <div>
                <p className="text-white/80 text-sm font-medium">{label}</p>
                <h3 className="text-4xl font-bold mt-2 tracking-tight">
                    {loading ? <span className="animate-pulse opacity-50">—</span> : value}
                </h3>
                <p className="text-white/70 text-xs mt-1 font-medium">{sub}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Icon size={24} />
            </div>
        </div>
    </div>
);

const StatusBar = ({ label, count, total, color }) => {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-semibold text-slate-700">{label}</span>
                <span className="text-sm font-bold text-slate-900">{count} <span className="text-slate-400 font-normal text-xs">({pct}%)</span></span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminOverview = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            const token = getToken();
            const resp = await axios.get('/api/admin/analytics', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(resp.data);
            setLastUpdated(new Date());
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const ov = data?.overview || {};
    const byStatus = data?.byStatus || [];
    const byCategory = data?.byCategory || [];
    const byDept = data?.byDepartment || [];
    const monthly = data?.monthlyTrend || [];
    const officers = data?.officerPerformance || [];
    const critical = data?.criticalComplaints || [];

    const totalCmpl = ov.totalComplaints || 0;
    const statusColors = {
        Pending: 'bg-amber-400',
        Assigned: 'bg-blue-400',
        'In Progress': 'bg-indigo-400',
        Resolved: 'bg-green-400',
        Rejected: 'bg-red-400',
        Transferred: 'bg-orange-400',
    };

    // Monthly chart helpers
    const maxMonthly = Math.max(...monthly.map(m => m.count), 1);

    const priorityColors = {
        Critical: 'bg-red-100 text-red-700 border-red-200',
        High: 'bg-orange-100 text-orange-700 border-orange-200',
        Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        Low: 'bg-slate-100 text-slate-600 border-slate-200',
    };

    return (
        <div className="space-y-8 pb-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Overview</h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        Live system statistics — {lastUpdated ? `Updated at ${lastUpdated.toLocaleTimeString()}` : 'Loading...'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all disabled:opacity-60"
                    >
                        <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                    <Link to="/admin/analytics" className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">
                        <BarChart2 size={16} />
                        Full Analytics
                    </Link>
                </div>
            </header>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                    icon={Users} label="Total Citizens" loading={loading}
                    value={ov.totalUsers ?? 0}
                    sub="Registered citizens"
                    gradient="bg-gradient-to-br from-violet-600 to-purple-700"
                />
                <StatCard
                    icon={Shield} label="Officers" loading={loading}
                    value={ov.totalOfficers ?? 0}
                    sub="Active officers"
                    gradient="bg-gradient-to-br from-blue-600 to-indigo-700"
                />
                <StatCard
                    icon={FileText} label="Complaints" loading={loading}
                    value={ov.totalComplaints ?? 0}
                    sub={`${ov.pendingComplaints ?? 0} pending · ${ov.resolvedComplaints ?? 0} resolved`}
                    gradient="bg-gradient-to-br from-orange-500 to-amber-600"
                />
                <StatCard
                    icon={AlertTriangle} label="SOS Incidents" loading={loading}
                    value={ov.totalSOS ?? 0}
                    sub={ov.activeSOS > 0 ? `⚡ ${ov.activeSOS} ACTIVE NOW` : 'No active incidents'}
                    gradient={ov.activeSOS > 0 ? "bg-gradient-to-br from-red-600 to-rose-700" : "bg-gradient-to-br from-red-500 to-rose-600"}
                />
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Complaint Status Breakdown */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-indigo-50 rounded-xl">
                                <Activity size={20} className="text-indigo-600" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-lg">Complaint Status Breakdown</h3>
                        </div>
                        <span className="text-xs text-slate-500 font-medium bg-slate-50 px-2 py-1 rounded-lg">{totalCmpl} total</span>
                    </div>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3, 4].map(i => <div key={i} className="h-6 bg-slate-100 rounded-full animate-pulse" />)}
                        </div>
                    ) : byStatus.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-8">No complaint data yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {byStatus.map(s => (
                                <StatusBar
                                    key={s._id}
                                    label={s._id}
                                    count={s.count}
                                    total={totalCmpl}
                                    color={statusColors[s._id] || 'bg-slate-400'}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Top Officers */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-2 bg-yellow-50 rounded-xl">
                            <Star size={20} className="text-yellow-500" />
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg">Top Officers</h3>
                    </div>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
                        </div>
                    ) : officers.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-slate-400">
                            <Shield size={36} className="mb-2 opacity-30" />
                            <p className="text-sm text-center">No resolved cases yet to rank officers.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {officers.map((off, i) => (
                                <div key={off._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0
                                        ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-slate-100 text-slate-700' : 'bg-orange-100 text-orange-700'}`}>
                                        #{i + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 text-sm truncate">{off.name || 'Unknown Officer'}</p>
                                        <p className="text-xs text-slate-500">{off.resolvedCount} resolved</p>
                                    </div>
                                    {off.avgRating > 0 && (
                                        <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                                            <Star size={12} fill="currentColor" />
                                            {off.avgRating}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Second row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Monthly Trend */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-2 bg-green-50 rounded-xl">
                            <TrendingUp size={20} className="text-green-600" />
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg">Monthly Complaint Trend</h3>
                    </div>
                    {loading ? (
                        <div className="flex items-end gap-3 h-32">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="flex-1 bg-slate-100 rounded-t-lg animate-pulse" style={{ height: `${Math.random() * 80 + 20}%` }} />
                            ))}
                        </div>
                    ) : monthly.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-8">No monthly data available.</p>
                    ) : (
                        <div className="flex items-end gap-2 h-36">
                            {monthly.map((m, i) => {
                                const h = Math.max((m.count / maxMonthly) * 100, 5);
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                                        <div className="relative w-full flex items-end justify-center">
                                            <div
                                                className="w-full bg-indigo-100 hover:bg-indigo-500 rounded-t-lg transition-colors cursor-pointer relative"
                                                style={{ height: `${h * 1.2}px` }}
                                                title={`${m.count} complaints`}
                                            >
                                                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                    {m.count}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">{MONTHS[(m._id?.month || 1) - 1]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Categories */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-2 bg-purple-50 rounded-xl">
                            <Tag size={20} className="text-purple-600" />
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg">By Category</h3>
                    </div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map(i => <div key={i} className="h-8 bg-slate-100 rounded-lg animate-pulse" />)}
                        </div>
                    ) : byCategory.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-8">No category data yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {byCategory.slice(0, 6).map((c, i) => (
                                <div key={c._id} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
                                        <span className="text-sm text-slate-700 font-medium truncate max-w-[130px]">{c._id || 'Unknown'}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded-lg">{c.count}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Third row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Department Load */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-50 rounded-xl">
                                <Building2 size={20} className="text-blue-600" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-lg">Department Load</h3>
                        </div>
                        <Link to="/admin/departments" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                            Manage <ChevronRight size={14} />
                        </Link>
                    </div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />)}
                        </div>
                    ) : byDept.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-8">No department data yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {byDept.slice(0, 5).map((d, i) => {
                                const maxDept = Math.max(...byDept.map(x => x.count), 1);
                                const pct = Math.round((d.count / maxDept) * 100);
                                const colors = ['from-blue-500', 'from-indigo-500', 'from-purple-500', 'from-pink-500', 'from-rose-500'];
                                return (
                                    <div key={d._id || i} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-sm font-semibold text-slate-700 truncate max-w-[150px]">{d.name || 'Unassigned'}</span>
                                                <span className="text-xs font-bold text-slate-900">{d.count}</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full bg-gradient-to-r ${colors[i]} to-blue-400 transition-all duration-700`} style={{ width: `${pct}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Critical Complaints */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-red-50 rounded-xl">
                                <Zap size={20} className="text-red-600" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-lg">Critical Complaints</h3>
                        </div>
                        <Link to="/admin/complaints" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                            View All <ChevronRight size={14} />
                        </Link>
                    </div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
                        </div>
                    ) : critical.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-slate-400">
                            <CheckCircle size={36} className="mb-2 text-green-400 opacity-60" />
                            <p className="text-sm text-center font-medium">No critical complaints! 🎉</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {critical.map((c) => (
                                <div key={c._id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
                                    <div className="p-1.5 bg-red-100 rounded-lg flex-shrink-0 mt-0.5">
                                        <AlertTriangle size={14} className="text-red-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 text-sm truncate">{c.title}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${priorityColors[c.priority] || priorityColors.Medium}`}>
                                                {c.priority}
                                            </span>
                                            {c.department?.name && (
                                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                                    <Building2 size={10} /> {c.department.name}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1">
                                            <Clock size={10} className="inline mr-1" />
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-lg font-bold flex-shrink-0
                                        ${c.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                            c.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                'bg-blue-100 text-blue-700'}`}>
                                        {c.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-slate-900 text-lg mb-5">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { to: '/admin/users', icon: Users, label: 'Manage Users', sub: 'Add or edit accounts', bg: 'bg-violet-50', text: 'text-violet-600', hov: 'hover:border-violet-200 hover:bg-violet-50' },
                        { to: '/admin/departments', icon: Building2, label: 'Departments', sub: 'Organise departments', bg: 'bg-blue-50', text: 'text-blue-600', hov: 'hover:border-blue-200 hover:bg-blue-50' },
                        { to: '/admin/complaints', icon: FileText, label: 'Complaints', sub: 'Monitor & assign', bg: 'bg-orange-50', text: 'text-orange-600', hov: 'hover:border-orange-200 hover:bg-orange-50' },
                        { to: '/admin/analytics', icon: BarChart2, label: 'Reports', sub: 'Export & analyse', bg: 'bg-green-50', text: 'text-green-600', hov: 'hover:border-green-200 hover:bg-green-50' },
                    ].map(({ to, icon: Icon, label, sub, bg, text, hov }) => (
                        <Link
                            key={to}
                            to={to}
                            className={`p-5 rounded-xl border border-slate-200 ${hov} transition-all group text-left`}
                        >
                            <div className={`w-12 h-12 ${bg} ${text} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                <Icon size={22} />
                            </div>
                            <h4 className="font-bold text-slate-900 text-sm">{label}</h4>
                            <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;

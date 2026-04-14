
import React, { useState, useEffect } from 'react';
import {
    Activity, CheckCircle, Navigation, Clock, FileText, MapPin,
    ShieldAlert, AlertTriangle, XCircle, Filter, RefreshCw, Eye, Phone
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const statusConfig = {
    Active:     { color: 'bg-red-100 text-red-700',     dot: 'bg-red-500',     icon: AlertTriangle },
    Assigned:   { color: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500', icon: Navigation },
    Responding: { color: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500',    icon: Navigation },
    Arrived:    { color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500',  icon: MapPin },
    Resolved:   { color: 'bg-green-100 text-green-700',  dot: 'bg-green-500',   icon: CheckCircle },
    'False Alarm': { color: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400', icon: XCircle },
};

const RescueStatusDashboard = () => {
    const [missions, setMissions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();

    const fetchData = async (silent = false) => {
        if (!silent) setLoading(true);
        else setRefreshing(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) return;

            const [statsRes, allRes] = await Promise.all([
                axios.get('/api/sos/stats', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/sos/active', { headers: { Authorization: `Bearer ${token}` } }),
            ]);

            setStats(statsRes.data);
            // Combine recent activity from stats with active
            const activity = statsRes.data?.recentActivity || [];
            const active   = allRes.data || [];

            // Merge and deduplicate by _id
            const map = new Map();
            [...active, ...activity].forEach(m => map.set(m._id, m));
            setMissions(Array.from(map.values()).sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            ));
        } catch (err) {
            console.error('Status page fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const filtered = filter === 'All' ? missions : missions.filter(m => m.status === filter);

    const counts = {
        total:      stats?.stats?.total    || 0,
        resolved:   stats?.stats?.resolved || 0,
        active:     missions.filter(m => m.status === 'Active').length,
        responding: missions.filter(m => ['Responding', 'Assigned', 'Arrived'].includes(m.status)).length,
    };

    const successRate = counts.total > 0 ? Math.round((counts.resolved / counts.total) * 100) : 0;

    const FILTERS = ['All', 'Active', 'Assigned', 'Responding', 'Arrived', 'Resolved', 'False Alarm'];

    return (
        <div className="space-y-10 animate-in fade-in duration-500 pb-16">

            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Mission Status Hub</h1>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mt-1">
                        Real-time operational overview & incident history
                    </p>
                </div>
                <button
                    onClick={() => fetchData(true)}
                    disabled={refreshing}
                    className="flex items-center gap-3 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl disabled:opacity-50"
                >
                    <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                    {refreshing ? 'Refreshing...' : 'Refresh Data'}
                </button>
            </header>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard label="Total Incidents" value={counts.total} icon={FileText} accent="slate" />
                <MetricCard label="Resolved" value={counts.resolved} icon={CheckCircle} accent="green" />
                <MetricCard label="In Progress" value={counts.responding} icon={Navigation} accent="indigo" pulse />
                <MetricCard label="Success Rate" value={`${successRate}%`} icon={ShieldAlert} accent="orange" />
            </div>

            {/* Category Breakdown */}
            {stats?.categoryStats?.length > 0 && (
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
                        <Activity size={20} className="text-indigo-500" />
                        Incident Categories
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {stats.categoryStats.map((cat, i) => {
                            const pct = counts.total > 0 ? Math.round((cat.total / counts.total) * 100) : 0;
                            const COLORS = ['indigo', 'red', 'orange', 'green', 'blue', 'purple'];
                            const c = COLORS[i % COLORS.length];
                            return (
                                <div key={cat._id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                                    <div className="flex justify-between items-center mb-4">
                                        <p className="font-black text-slate-900 text-sm truncate">{cat._id || 'General'}</p>
                                        <span className={`text-xs font-black px-2 py-1 rounded-lg bg-${c}-100 text-${c}-700`}>{cat.total} total</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-${c}-500 rounded-full transition-all duration-700`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">
                                        <span>{cat.resolved || 0} resolved</span>
                                        <span>{pct}% of total</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Mission History Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                {/* Filter Bar */}
                <div className="p-6 border-b border-slate-50 flex flex-wrap gap-3 items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={18} className="text-slate-400" />
                        Mission History
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {FILTERS.map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                    filter === f
                                        ? 'bg-slate-900 text-white shadow-lg'
                                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                                }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="py-24 text-center">
                        <div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Loading mission data...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-24 text-center">
                        <ShieldAlert size={56} className="text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No missions found for this filter</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/80">
                                    {['Caller / Victim', 'Emergency Type', 'Location', 'Status', 'Time', 'Action'].map(h => (
                                        <th key={h} className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.map(mission => {
                                    const cfg = statusConfig[mission.status] || statusConfig['Active'];
                                    const Icon = cfg.icon;
                                    const name = mission.callerName || mission.citizen?.name || 'Guest / Anonymous';
                                    const phone = mission.phoneNumber || mission.citizen?.phone || '—';
                                    return (
                                        <tr key={mission._id} className="hover:bg-slate-50/50 transition-all group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-600 text-sm shrink-0">
                                                        {name[0]?.toUpperCase() || 'G'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 text-sm leading-tight">{name}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                                            <Phone size={9} /> {phone}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                                                    {mission.emergencyType}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <p className="text-xs text-slate-600 font-bold max-w-[180px] truncate flex items-center gap-1">
                                                    <MapPin size={11} className="text-slate-400 shrink-0" />
                                                    {mission.location?.address || 'Location not captured'}
                                                </p>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ${cfg.color}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${mission.status === 'Active' ? 'animate-pulse' : ''}`} />
                                                    {mission.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div>
                                                    <p className="text-xs font-black text-slate-700">
                                                        {new Date(mission.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 font-bold">
                                                        {new Date(mission.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <button
                                                    onClick={() => navigate(`/rescue/sos/${mission._id}`)}
                                                    className="flex items-center gap-2 text-[10px] font-black text-indigo-600 hover:text-white hover:bg-indigo-600 px-4 py-2 rounded-xl uppercase tracking-widest transition-all group-hover:shadow-md"
                                                >
                                                    <Eye size={12} /> View
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {filtered.length > 0 && (
                    <div className="p-6 border-t border-slate-50 flex justify-between items-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Showing {filtered.length} of {missions.length} total records
                        </p>
                        <button
                            onClick={() => navigate('/rescue/requests')}
                            className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
                        >
                            View Live Queue →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const MetricCard = ({ label, value, icon: Icon, accent, pulse }) => {
    const accents = {
        slate:  { bg: 'bg-slate-50',   text: 'text-slate-700',  icon: 'bg-slate-200   text-slate-600'  },
        green:  { bg: 'bg-green-50',   text: 'text-green-700',  icon: 'bg-green-200   text-green-700'  },
        indigo: { bg: 'bg-indigo-50',  text: 'text-indigo-700', icon: 'bg-indigo-200  text-indigo-700' },
        orange: { bg: 'bg-orange-50',  text: 'text-orange-700', icon: 'bg-orange-200  text-orange-700' },
    };
    const a = accents[accent] || accents.slate;
    return (
        <div className={`${a.bg} p-8 rounded-[2rem] flex items-center justify-between`}>
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{label}</p>
                <h3 className={`text-4xl font-black ${a.text}`}>{value}</h3>
            </div>
            <div className={`p-4 rounded-2xl ${a.icon}`}>
                <Icon size={28} className={pulse ? 'animate-pulse' : ''} />
            </div>
        </div>
    );
};

export default RescueStatusDashboard;

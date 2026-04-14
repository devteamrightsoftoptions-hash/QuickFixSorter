
import React, { useState, useEffect, useRef } from 'react';
import {
    MapPin, Navigation, Phone, CheckCircle, AlertCircle,
    Activity, ShieldAlert, XCircle, Eye, RefreshCw, Clock,
    ChevronLeft, ChevronRight
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const STATUS_CONFIG = {
    Active:     { color: 'text-red-700 bg-red-100',      border: 'border-l-red-500',    dot: 'bg-red-500 animate-pulse' },
    Assigned:   { color: 'text-indigo-700 bg-indigo-100', border: 'border-l-indigo-500', dot: 'bg-indigo-500' },
    Responding: { color: 'text-blue-700 bg-blue-100',    border: 'border-l-blue-500',   dot: 'bg-blue-500' },
    Arrived:    { color: 'text-orange-700 bg-orange-100', border: 'border-l-orange-500', dot: 'bg-orange-500' },
    Resolved:   { color: 'text-green-700 bg-green-100',  border: 'border-l-green-500',  dot: 'bg-green-500' },
    'False Alarm': { color: 'text-slate-600 bg-slate-100', border: 'border-l-slate-400', dot: 'bg-slate-400' },
};

const FILTERS = ['All', 'Active', 'Responding', 'Arrived', 'Resolved', 'False Alarm'];

const PAGE_SIZE = 10;

const EmergencyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [refreshing, setRefreshing] = useState(false);
    const prevCountRef = useRef(0);
    const navigate = useNavigate();







    const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;

    const fetchAll = async (silent = false) => {
        if (silent) setRefreshing(true);
        try {
            const token = getToken();
            if (!token) return;

            const [allRes, statsRes] = await Promise.all([
                axios.get('/api/sos/all', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/sos/stats', { headers: { Authorization: `Bearer ${token}` } }),
            ]);

            const data = Array.isArray(allRes.data) ? allRes.data : [];
            setRequests(data);
            setStats(statsRes.data);

            const activeCount = data.filter(r => r.status === 'Active').length;
            prevCountRef.current = activeCount;
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAll();
        const interval = setInterval(() => fetchAll(true), 8000);
        return () => clearInterval(interval);
    }, []);

    const handleAccept = async (id) => {
        try {
            const token = getToken();
            await axios.put(`/api/sos/${id}/accept`, {}, { headers: { Authorization: `Bearer ${token}` } });
            navigate(`/rescue/sos/${id}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to accept request');
        }
    };

    const filtered = filter === 'All' ? requests : requests.filter(r => r.status === filter);

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage   = Math.min(currentPage, totalPages);
    const pageStart  = (safePage - 1) * PAGE_SIZE;
    const paginated  = filtered.slice(pageStart, pageStart + PAGE_SIZE);

    // Reset to page 1 whenever filter changes
    const handleFilterChange = (f) => {
        setFilter(f);
        setCurrentPage(1);
    };

    // Count badges
    const counts = FILTERS.reduce((acc, f) => {
        acc[f] = f === 'All' ? requests.length : requests.filter(r => r.status === f).length;
        return acc;
    }, {});

    const totalResolved = stats?.stats?.resolved || 0;
    const totalRequests = stats?.stats?.total || 0;
    const successRate  = totalRequests > 0 ? Math.round((totalResolved / totalRequests) * 100) : 0;

    // Build visible page numbers (max 5 around current)
    const getPageNumbers = () => {
        const pages = [];
        const delta = 2;
        const start = Math.max(1, safePage - delta);
        const end   = Math.min(totalPages, safePage + delta);
        if (start > 1) pages.push(1, '...');
        for (let i = start; i <= end; i++) pages.push(i);
        if (end < totalPages) pages.push('...', totalPages);
        return pages;
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-16">

            {/* Header */}
            <header className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                            <ShieldAlert className="text-red-500" size={32} />
                            Rescue Requests
                        </h1>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mt-1">
                            All SOS alerts — active, in-progress & resolved
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-2xl font-black text-xs tracking-widest">
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            {counts['Active']} LIVE
                        </div>

                        <button
                            onClick={() => fetchAll(true)}
                            disabled={refreshing}
                            className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-black transition-all disabled:opacity-50"
                        >
                            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <SummaryCard label="Total Requests" value={totalRequests} color="slate" />
                <SummaryCard label="Active / Live" value={counts['Active']} color="red" pulse />
                <SummaryCard label="Resolved" value={totalResolved} color="green" />
                <SummaryCard label="Success Rate" value={`${successRate}%`} color="indigo" />
            </div>

            {/* Category Breakdown Table */}
            {stats?.categoryStats?.length > 0 && (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                        <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-2">
                            <Activity size={16} className="text-indigo-500" /> Analytics Summary
                        </h3>
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">By category</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50">
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Total</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Resolved</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Rate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {stats.categoryStats.map((item, idx) => {
                                    const pct = item.total > 0 ? Math.round((item.resolved / item.total) * 100) : 0;
                                    return (
                                        <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                                            <td className="px-6 py-4 font-black text-slate-800">{item._id || 'General'}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-black">{item.total}</span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-black">{item.resolved}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <span className="text-xs font-black text-slate-500">{pct}%</span>
                                                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot>
                                <tr className="bg-slate-900 text-white">
                                    <td className="px-6 py-4 font-black rounded-bl-2xl">TOTAL</td>
                                    <td className="px-6 py-4 text-center font-black">{totalRequests}</td>
                                    <td className="px-6 py-4 text-center font-black">{totalResolved}</td>
                                    <td className="px-6 py-4 text-right font-black rounded-br-2xl">{successRate}% SUCCESS</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-3">
                {FILTERS.map(f => (
                    <button
                        key={f}
                        onClick={() => handleFilterChange(f)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                            filter === f
                                ? 'bg-slate-900 text-white shadow-xl'
                                : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
                        }`}
                    >
                        {f}
                        <span className={`text-[10px] px-2 py-0.5 rounded-lg font-black ${filter === f ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            {counts[f]}
                        </span>
                    </button>
                ))}
            </div>

            {/* Request Cards */}
            {loading ? (
                <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-100">
                    <div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Loading requests...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-100">
                    <CheckCircle size={56} className="text-slate-200 mx-auto mb-4" />
                    <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest">No Requests Found</h3>
                    <p className="text-slate-400 text-sm font-bold mt-2">No records match the current filter.</p>
                </div>
            ) : (
                <div className="space-y-5">
                    {paginated.map((req) => {
                        const cfg = STATUS_CONFIG[req.status] || STATUS_CONFIG['Active'];
                        const name = req.callerName || req.citizen?.name || 'Anonymous';
                        const phone = req.phoneNumber || req.citizen?.phone || '—';
                        const isActive = req.status === 'Active';
                        const isInProgress = ['Responding', 'Assigned', 'Arrived'].includes(req.status);
                        const isResolved = req.status === 'Resolved';

                        return (
                            <div key={req._id} className={`bg-white rounded-[2rem] border-l-8 shadow-sm hover:shadow-xl transition-all ${cfg.border}`}>
                                <div className="p-8">
                                    <div className="flex flex-col lg:flex-row gap-8">
                                        <div className="flex-1 min-w-0">
                                            {/* Top row */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                                <div className="flex items-center gap-3">
                                                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ${cfg.color}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                                        {req.status}
                                                    </span>
                                                    <span className="text-slate-300 font-mono text-xs font-bold">#{req._id.slice(-6).toUpperCase()}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold">
                                                    <Clock size={12} />
                                                    {new Date(req.createdAt).toLocaleString([], {
                                                        month: 'short', day: 'numeric',
                                                        hour: '2-digit', minute: '2-digit'
                                                    })}
                                                </div>
                                            </div>

                                            <h3 className="text-2xl font-black text-slate-900 mb-2 truncate">{req.emergencyType}</h3>

                                            {req.description && (
                                                <p className="text-slate-500 text-sm italic bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 mb-5 line-clamp-2">
                                                    "{req.description}"
                                                </p>
                                            )}

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                    <MapPin className="text-red-500 mt-0.5 shrink-0" size={18} />
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Location</p>
                                                        <p className="text-sm font-bold text-slate-800 truncate">{req.location?.address || 'GPS Location'}</p>
                                                        {req.location?.coordinates && (
                                                            <a
                                                                href={`https://www.google.com/maps?q=${req.location.coordinates[1]},${req.location.coordinates[0]}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[10px] text-indigo-500 hover:underline font-black"
                                                            >
                                                                Open in Maps →
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                    <Phone className="text-indigo-500 mt-0.5 shrink-0" size={18} />
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Caller</p>
                                                        <p className="text-sm font-black text-slate-800">{name}</p>
                                                        <p className="text-xs text-slate-500 font-bold">{phone}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {isResolved && req.resolvedAt && (
                                                <div className="mt-4 flex items-center gap-2 text-green-600 text-xs font-black p-3 bg-green-50 rounded-xl border border-green-100">
                                                    <CheckCircle size={14} />
                                                    Resolved on {new Date(req.resolvedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            )}
                                        </div>

                                        {/* Action column */}
                                        <div className="flex lg:flex-col flex-row gap-3 justify-center lg:min-w-[180px]">
                                            {isActive && (
                                                <button
                                                    onClick={() => handleAccept(req._id)}
                                                    className="flex-1 py-4 bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-red-500/20 hover:bg-red-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <Navigation size={16} /> Accept Mission
                                                </button>
                                            )}

                                            {isInProgress && (
                                                <button
                                                    onClick={() => navigate(`/rescue/sos/${req._id}`)}
                                                    className="flex-1 py-4 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <Activity size={16} /> Open Tracker
                                                </button>
                                            )}

                                            {isResolved && (
                                                <div className="flex-1 py-4 bg-green-50 text-green-700 border-2 border-green-200 font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2">
                                                    <CheckCircle size={16} /> Resolved
                                                </div>
                                            )}

                                            <button
                                                onClick={() => navigate(`/rescue/sos/${req._id}`)}
                                                className="flex-1 py-4 bg-white border-2 border-slate-100 text-slate-600 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Eye size={16} /> Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ─── PAGINATION BAR ─────────────────────────────────── */}
            {!loading && filtered.length > PAGE_SIZE && (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    {/* Info */}
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                        Page {safePage} of {totalPages}
                        <span className="text-slate-300 mx-2">·</span>
                        Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of {filtered.length} records
                    </p>

                    {/* Controls */}
                    <div className="flex items-center gap-2">
                        {/* Prev */}
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={safePage === 1}
                            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronLeft size={16} /> Prev
                        </button>

                        {/* Page numbers */}
                        <div className="flex items-center gap-1.5">
                            {getPageNumbers().map((page, idx) =>
                                page === '...' ? (
                                    <span key={`ellipsis-${idx}`} className="px-2 text-slate-300 font-black text-sm">…</span>
                                ) : (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-10 h-10 rounded-xl font-black text-xs transition-all ${
                                            page === safePage
                                                ? 'bg-slate-900 text-white shadow-lg'
                                                : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-100'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                )
                            )}
                        </div>

                        {/* Next */}
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={safePage === totalPages}
                            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest bg-slate-900 text-white hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            Next <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const SummaryCard = ({ label, value, color, pulse }) => {
    const colors = {
        slate:  'bg-white border-slate-100 text-slate-900',
        red:    'bg-red-50 border-red-100 text-red-700',
        green:  'bg-green-50 border-green-100 text-green-700',
        indigo: 'bg-indigo-50 border-indigo-100 text-indigo-700',
    };
    return (
        <div className={`p-7 rounded-[2rem] border-2 ${colors[color]}`}>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{label}</p>
            <h3 className={`text-4xl font-black ${pulse ? 'animate-pulse' : ''}`}>{value}</h3>
        </div>
    );
};

export default EmergencyRequests;

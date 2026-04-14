
import React, { useState, useEffect } from 'react';
import {
    ShieldAlert, MapPin, Phone, Clock, CheckCircle, Navigation,
    AlertTriangle, XCircle, RefreshCw, Activity, User, ExternalLink
} from 'lucide-react';
import axios from 'axios';

const STATUS_CONFIG = {
    Active:       { label: 'Active',       color: 'bg-red-100 text-red-700 border-red-200',         icon: AlertTriangle,  bar: 'bg-red-500',    step: 1 },
    Assigned:     { label: 'Assigned',     color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: Navigation,     bar: 'bg-indigo-500', step: 2 },
    Responding:   { label: 'Responding',   color: 'bg-blue-100 text-blue-700 border-blue-200',       icon: Navigation,     bar: 'bg-blue-500',   step: 3 },
    Arrived:      { label: 'Arrived',      color: 'bg-orange-100 text-orange-700 border-orange-200', icon: MapPin,         bar: 'bg-orange-500', step: 4 },
    Resolved:     { label: 'Resolved',     color: 'bg-green-100 text-green-700 border-green-200',    icon: CheckCircle,    bar: 'bg-green-500',  step: 5 },
    'False Alarm':{ label: 'False Alarm',  color: 'bg-slate-100 text-slate-500 border-slate-200',    icon: XCircle,        bar: 'bg-slate-400',  step: 0 },
};

const STEPS = ['Submitted', 'Assigned', 'Responding', 'Arrived', 'Resolved'];

const SOSStatusPage = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [expanded, setExpanded] = useState(null);

    const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;

    const fetchHistory = async (silent = false) => {
        if (silent) setRefreshing(true);
        try {
            const token = getToken();
            if (!token) return;
            const res = await axios.get('/api/sos/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = Array.isArray(res.data) ? res.data : [];
            setHistory(data);
            // Auto-expand the most recent active one
            const active = data.find(s => !['Resolved', 'False Alarm'].includes(s.status));
            if (active) setExpanded(active._id);
        } catch (err) {
            console.error('SOS history fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHistory();
        const interval = setInterval(() => fetchHistory(true), 10000);
        return () => clearInterval(interval);
    }, []);

    const active   = history.filter(s => !['Resolved', 'False Alarm'].includes(s.status));
    const resolved = history.filter(s => ['Resolved', 'False Alarm'].includes(s.status));

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-16 max-w-4xl mx-auto">

            {/* Header */}
            <header className="bg-gradient-to-r from-slate-900 to-indigo-900 p-8 rounded-[2rem] shadow-2xl text-white">
                <div className="flex justify-between items-start gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 bg-white/10 rounded-2xl">
                                <Activity size={24} className="text-indigo-300" />
                            </div>
                            <h1 className="text-3xl font-black tracking-tight">My SOS Status</h1>
                        </div>
                        <p className="text-slate-300 text-sm font-bold">
                            Track the real-time status of your emergency requests
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <button
                            onClick={() => fetchHistory(true)}
                            disabled={refreshing}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-50"
                        >
                            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                        {active.length > 0 && (
                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 border border-red-500/30 text-red-300 rounded-xl text-[10px] font-black uppercase tracking-widest">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                                {active.length} Active
                            </span>
                        )}
                    </div>
                </div>

                {/* Summary counters */}
                <div className="grid grid-cols-3 gap-4 mt-8">
                    <div className="bg-white/10 rounded-2xl p-4 text-center">
                        <p className="text-3xl font-black">{history.length}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Total Sent</p>
                    </div>
                    <div className="bg-red-500/20 rounded-2xl p-4 text-center border border-red-500/20">
                        <p className="text-3xl font-black text-red-300">{active.length}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">In Progress</p>
                    </div>
                    <div className="bg-green-500/20 rounded-2xl p-4 text-center border border-green-500/20">
                        <p className="text-3xl font-black text-green-300">{resolved.length}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Resolved</p>
                    </div>
                </div>
            </header>

            {/* Loading */}
            {loading ? (
                <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Loading your SOS history...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="py-24 text-center bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                    <ShieldAlert size={56} className="text-slate-200 mx-auto mb-4" />
                    <h3 className="text-xl font-black text-slate-400">No SOS Requests Found</h3>
                    <p className="text-slate-400 text-sm font-bold mt-2">You haven't submitted any SOS alerts yet.</p>
                </div>
            ) : (
                <>
                    {/* Active / In-Progress */}
                    {active.length > 0 && (
                        <section>
                            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                Active Requests
                            </h2>
                            <div className="space-y-4">
                                {active.map(sos => (
                                    <SOSCard
                                        key={sos._id}
                                        sos={sos}
                                        isExpanded={expanded === sos._id}
                                        onToggle={() => setExpanded(expanded === sos._id ? null : sos._id)}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Resolved History */}
                    {resolved.length > 0 && (
                        <section>
                            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <CheckCircle size={12} className="text-green-500" />
                                History
                            </h2>
                            <div className="space-y-4">
                                {resolved.map(sos => (
                                    <SOSCard
                                        key={sos._id}
                                        sos={sos}
                                        isExpanded={expanded === sos._id}
                                        onToggle={() => setExpanded(expanded === sos._id ? null : sos._id)}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </div>
    );
};

/* ─── Individual SOS Card ─────────────────────────────────────────── */
const SOSCard = ({ sos, isExpanded, onToggle }) => {
    const cfg = STATUS_CONFIG[sos.status] || STATUS_CONFIG['Active'];
    const Icon = cfg.icon;
    const step = cfg.step;
    const isResolved = sos.status === 'Resolved';
    const isFalse = sos.status === 'False Alarm';

    return (
        <div
            className={`bg-white rounded-[2rem] border shadow-sm hover:shadow-xl transition-all overflow-hidden ${
                isResolved ? 'border-green-100' : isFalse ? 'border-slate-100' : 'border-red-100 ring-2 ring-red-100'
            }`}
        >
            {/* Card Header — always visible */}
            <button
                onClick={onToggle}
                className="w-full text-left p-6 flex items-center gap-5 group"
            >
                {/* Status icon */}
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${cfg.color}`}>
                    <Icon size={24} />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3 mb-1">
                        <h3 className="font-black text-slate-900 text-lg truncate">{sos.emergencyType}</h3>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-xl border uppercase tracking-widest shrink-0 ${cfg.color}`}>
                            {cfg.label}
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-[11px] font-bold text-slate-400">
                        <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(sos.createdAt).toLocaleString([], {
                                month: 'short', day: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                            })}
                        </span>
                        <span className="font-mono text-slate-300">#{sos._id.slice(-6).toUpperCase()}</span>
                    </div>
                </div>

                <span className={`text-slate-400 font-bold text-lg transition-transform duration-300 shrink-0 ${isExpanded ? 'rotate-180' : ''}`}>
                    ⌄
                </span>
            </button>

            {/* Progress bar (always visible) */}
            {!isFalse && (
                <div className="px-6 pb-4">
                    <div className="flex items-center gap-1 mb-2">
                        {STEPS.map((s, i) => {
                            const done = i < step;
                            const current = i === step - 1;
                            return (
                                <React.Fragment key={s}>
                                    <div className="flex flex-col items-center gap-1 flex-1">
                                        <div className={`w-full h-1.5 rounded-full transition-all ${done || current ? cfg.bar : 'bg-slate-100'}`} />
                                        <span className={`text-[9px] font-black uppercase tracking-widest ${current ? 'text-slate-700' : done ? 'text-slate-400' : 'text-slate-200'}`}>
                                            {s}
                                        </span>
                                    </div>
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Expandable details */}
            {isExpanded && (
                <div className="px-6 pb-6 space-y-4 border-t border-slate-50 pt-4">

                    {/* Description */}
                    {sos.description && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Your Message</p>
                            <p className="text-sm text-slate-700 font-bold italic">"{sos.description}"</p>
                        </div>
                    )}

                    {/* Location */}
                    {sos.location && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 flex items-center gap-1">
                                <MapPin size={10} /> Reported Location
                            </p>
                            <p className="text-sm text-slate-700 font-bold">{sos.location.address || 'GPS location captured'}</p>
                            {sos.location.coordinates && (
                                <a
                                    href={`https://www.google.com/maps?q=${sos.location.coordinates[1]},${sos.location.coordinates[0]}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 mt-2 text-[10px] font-black text-indigo-600 hover:underline uppercase tracking-widest"
                                >
                                    <ExternalLink size={10} /> View on Google Maps
                                </a>
                            )}
                        </div>
                    )}

                    {/* Assigned Rescuer */}
                    {sos.assignedRescueTeam ? (
                        <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                            <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mb-2 flex items-center gap-1">
                                <User size={10} /> Assigned Rescue Team
                            </p>
                            <p className="text-sm font-black text-indigo-900">{sos.assignedRescueTeam.name || 'Rescue Team'}</p>
                            {sos.assignedRescueTeam.phone && (
                                <a
                                    href={`tel:${sos.assignedRescueTeam.phone}`}
                                    className="inline-flex items-center gap-1 mt-1 text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
                                >
                                    <Phone size={10} /> {sos.assignedRescueTeam.phone}
                                </a>
                            )}
                        </div>
                    ) : (
                        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                                <Navigation size={16} className="text-amber-600 animate-pulse" />
                            </div>
                            <div>
                                <p className="text-sm font-black text-amber-800">Assigning rescue team...</p>
                                <p className="text-[10px] text-amber-600 font-bold">Your request is in the queue. Help is on the way.</p>
                            </div>
                        </div>
                    )}

                    {/* Resolved details */}
                    {isResolved && sos.resolvedAt && (
                        <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3">
                            <CheckCircle size={20} className="text-green-600 shrink-0" />
                            <div>
                                <p className="text-sm font-black text-green-800">Mission Resolved</p>
                                <p className="text-[10px] text-green-600 font-bold">
                                    {new Date(sos.resolvedAt).toLocaleString([], {
                                        month: 'long', day: 'numeric',
                                        hour: '2-digit', minute: '2-digit'
                                    })}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SOSStatusPage;

import React, { useState, useEffect, useRef } from 'react';
import {
    Search, RefreshCw, MapPin, Calendar, Clock, CheckCircle, AlertCircle,
    FileText, ArrowUpDown, X, Eye, Loader2, Building2,
    ListChecks, Zap, Wrench, Droplets, Trash2, TreePine,
    Shield, MoreHorizontal, MessageSquare, User, Send,
    Bell, ArrowRight, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';

// ── Helpers ────────────────────────────────────────────────
const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;
const getMe = () => JSON.parse(localStorage.getItem('userInfo') || '{}');

// ── Status config ──────────────────────────────────────────
const STATUS = {
    Pending: { label: 'Pending', dot: 'bg-amber-400', text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: Clock },
    Assigned: { label: 'Assigned', dot: 'bg-blue-400', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', icon: User },
    'In Progress': { label: 'In Progress', dot: 'bg-indigo-400', text: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', icon: RefreshCw },
    Resolved: { label: 'Resolved', dot: 'bg-emerald-400', text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle },
    Rejected: { label: 'Rejected', dot: 'bg-red-400', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: AlertCircle },
    Transferred: { label: 'Transferred', dot: 'bg-orange-400', text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', icon: ArrowRight },
};
const getStatusCfg = (s) => STATUS[s] || STATUS['Pending'];

// ── Category icon map ──────────────────────────────────────
const CAT_ICON = {
    road: { icon: Wrench, color: 'text-orange-500', bg: 'bg-orange-100' },
    water: { icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-100' },
    electricity: { icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-100' },
    sanitation: { icon: Trash2, color: 'text-green-500', bg: 'bg-green-100' },
    park: { icon: TreePine, color: 'text-teal-500', bg: 'bg-teal-100' },
    safety: { icon: Shield, color: 'text-red-500', bg: 'bg-red-100' },
    building: { icon: Building2, color: 'text-slate-500', bg: 'bg-slate-100' },
    default: { icon: MoreHorizontal, color: 'text-purple-500', bg: 'bg-purple-100' },
};
const getCatIcon = (name = '') => {
    const k = Object.keys(CAT_ICON).find(k => name.toLowerCase().includes(k));
    return CAT_ICON[k] || CAT_ICON.default;
};

// ── Status Badge ───────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const cfg = getStatusCfg(status);
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
};

// ── Chat Message Bubble ────────────────────────────────────
const Bubble = ({ msg, myId }) => {
    const isMine = (msg.sender?._id || msg.sender) === myId;
    const isSystem = ['status_change', 'transfer', 'assignment'].includes(msg.type);

    if (isSystem) return (
        <div className="flex justify-center my-2 px-2">
            <div className="flex items-start gap-2 px-3 py-2 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs text-indigo-600 font-medium max-w-full">
                <span className="flex-shrink-0 mt-0.5">
                    {msg.type === 'transfer' ? '🔁' : msg.type === 'status_change' ? '🔔' : '📋'}
                </span>
                <span className="leading-relaxed">{msg.text}</span>
            </div>
        </div>
    );

    return (
        <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2 px-1`}>
            {!isMine && (
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-black flex-shrink-0 mr-2 mt-1">
                    {(msg.senderName || 'O')[0].toUpperCase()}
                </div>
            )}
            <div className={`max-w-[80%]`}>
                {!isMine && (
                    <p className="text-[10px] font-bold text-slate-400 mb-0.5 ml-1">
                        {msg.senderName} · {msg.senderRole}
                    </p>
                )}
                <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed
                    ${isMine
                        ? 'bg-indigo-600 text-white rounded-br-sm shadow-md shadow-indigo-200'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                    }`}
                >
                    {msg.text}
                </div>
                <p className={`text-[10px] text-slate-400 mt-0.5 ${isMine ? 'text-right mr-1' : 'ml-1'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
    );
};

// ── Detail Drawer ──────────────────────────────────────────
const DetailDrawer = ({ complaint, onClose }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [messages, setMessages] = useState([]);
    const [msgLoading, setMsgLoading] = useState(false);
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const bottomRef = useRef(null);
    const me = getMe();

    if (!complaint) return null;
    const cfg = getStatusCfg(complaint.status);
    const catMeta = getCatIcon(complaint.category?.name || complaint.category || '');
    const CatIcon = catMeta.icon;

    const timeline = [
        { label: 'Submitted', done: true, date: complaint.createdAt },
        { label: 'Assigned to Officer', done: ['Assigned', 'In Progress', 'Resolved'].includes(complaint.status), date: complaint.assignedAt },
        { label: 'In Progress', done: ['In Progress', 'Resolved'].includes(complaint.status), date: complaint.inProgressAt },
        { label: 'Resolved', done: complaint.status === 'Resolved', date: complaint.resolvedAt },
    ];

    const fetchMessages = async () => {
        setMsgLoading(true);
        try {
            const res = await axios.get(`/api/complaints/${complaint._id}/messages`, {
                headers: { Authorization: `Bearer ${me.token}` }
            });
            setMessages(res.data);
        } catch { /* silent */ }
        finally { setMsgLoading(false); }
    };

    // Fetch messages when chat tab is opened
    useEffect(() => {
        if (activeTab === 'chat') fetchMessages();
    }, [activeTab]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if (!text.trim() || sending) return;
        setSending(true);
        try {
            const res = await axios.post(`/api/complaints/${complaint._id}/messages`,
                { text: text.trim() },
                { headers: { Authorization: `Bearer ${me.token}` } }
            );
            setMessages(p => [...p, res.data]);
            setText('');
        } catch { /* silent */ }
        finally { setSending(false); }
    };

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    const tabs = [
        { id: 'details', label: 'Details', icon: FileText },
        { id: 'chat', label: 'Messages', icon: MessageSquare },
    ];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end"
            onClick={onClose}
        >
            <motion.div
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-[26rem] bg-white h-full shadow-2xl flex flex-col"
            >
                {/* Header */}
                <div className="px-5 pt-5 pb-4 bg-gradient-to-br from-indigo-600 to-violet-700 flex-shrink-0">
                    <div className="flex items-start justify-between gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-xl ${catMeta.bg} flex items-center justify-center flex-shrink-0`}>
                            <CatIcon size={18} className={catMeta.color} />
                        </div>
                        <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors flex-shrink-0">
                            <X size={16} />
                        </button>
                    </div>
                    <h2 className="text-base font-black text-white leading-tight">{complaint.title || 'Complaint'}</h2>
                    <p className="text-indigo-200 text-xs mt-0.5">{complaint.category?.name || complaint.category || 'General'}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                        <StatusBadge status={complaint.status} />
                        <span className="text-indigo-300 text-[10px] font-mono">#{complaint._id?.slice(-6).toUpperCase()}</span>
                    </div>
                </div>

                {/* Transfer banner */}
                {complaint.status === 'Transferred' && (
                    <div className="bg-orange-50 border-b border-orange-200 px-4 py-2.5 flex items-start gap-2 flex-shrink-0">
                        <ArrowRight size={14} className="text-orange-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-bold text-orange-800">
                                Transferred to: {complaint.transferredTo?.name || complaint.department?.name || 'Another Department'}
                            </p>
                            {complaint.transferReason && (
                                <p className="text-[11px] text-orange-600 mt-0.5">Reason: {complaint.transferReason}</p>
                            )}
                            {complaint.transferMessage && (
                                <p className="text-[11px] text-orange-600">Officer note: {complaint.transferMessage}</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Resolution notes banner */}
                {complaint.resolutionNotes && (
                    <div className="bg-indigo-50 border-b border-indigo-100 px-4 py-2.5 flex items-start gap-2 flex-shrink-0">
                        <Bell size={13} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">Officer Note</p>
                            <p className="text-xs text-indigo-800 mt-0.5 leading-relaxed">{complaint.resolutionNotes}</p>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
                    {tabs.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setActiveTab(id)}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-bold border-b-2 transition-all -mb-px
                                ${activeTab === id ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <Icon size={13} /> {label}
                        </button>
                    ))}
                </div>

                {/* ── DETAILS TAB ── */}
                {activeTab === 'details' && (
                    <div className="flex-1 overflow-y-auto p-5 space-y-5">
                        {/* Key info */}
                        <div className="grid grid-cols-2 gap-2.5">
                            {[
                                { label: 'City', value: complaint.city || '—', icon: Building2 },
                                { label: 'Date', value: new Date(complaint.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), icon: Calendar },
                                { label: 'Status', value: complaint.status, icon: CheckCircle },
                                { label: 'Department', value: complaint.department?.name || '—', icon: Building2 },
                            ].map(({ label, value, icon: Icon }) => (
                                <div key={label} className="bg-slate-50 rounded-xl p-3">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <Icon size={11} className="text-slate-400" />
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                                    </div>
                                    <p className="text-xs font-semibold text-slate-800 leading-snug">{value}</p>
                                </div>
                            ))}

                            {/* Location spans full width */}
                            <div className="col-span-2 bg-slate-50 rounded-xl p-3">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <MapPin size={11} className="text-slate-400" />
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Address</p>
                                </div>
                                <p className="text-xs font-semibold text-slate-800 leading-snug">{complaint.location?.address || '—'}</p>
                            </div>
                        </div>

                        {/* Description */}
                        {complaint.description && (
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                    <MessageSquare size={11} /> Description
                                </p>
                                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-4">{complaint.description}</p>
                            </div>
                        )}

                        {/* Progress Timeline */}
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Progress Timeline</p>
                            <div className="relative">
                                <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-slate-100" />
                                <div className="space-y-4">
                                    {timeline.map((t, i) => (
                                        <div key={i} className="flex items-start gap-3 relative">
                                            <div className={`relative z-10 w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-all
                                                ${t.done ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-200'}`}>
                                                {t.done
                                                    ? <CheckCircle size={13} className="text-white" />
                                                    : <span className="w-2 h-2 rounded-full bg-slate-200" />
                                                }
                                            </div>
                                            <div className="pb-1 pt-0.5">
                                                <p className={`text-sm font-bold ${t.done ? 'text-slate-900' : 'text-slate-400'}`}>{t.label}</p>
                                                {t.done && t.date && (
                                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                                        {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Status History */}
                        {complaint.statusHistory?.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Activity Log</p>
                                <div className="space-y-2">
                                    {complaint.statusHistory.map((h, i) => (
                                        <div key={i} className="flex items-start gap-2.5 bg-slate-50 rounded-xl p-3">
                                            <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${getStatusCfg(h.status).dot}`} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className={`text-[11px] font-black ${getStatusCfg(h.status).text}`}>{h.status}</span>
                                                    <span className="text-[10px] text-slate-400 flex-shrink-0">
                                                        {new Date(h.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                </div>
                                                {h.note && <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{h.note}</p>}
                                                {h.changedByName && <p className="text-[10px] text-slate-400 mt-0.5">by {h.changedByName}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Evidence Photos */}
                        {complaint.images?.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Evidence Photos</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {complaint.images.map((img, i) => {
                                        const url = img.startsWith('http') ? img : `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img.replace(/\\/g, '/')}`;
                                        return (
                                            <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                                                className="aspect-square rounded-xl overflow-hidden border border-slate-200 block group">
                                                <img src={url} alt={`Evidence ${i + 1}`}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                    onError={e => { e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-xs text-red-400 bg-red-50">Error</div>'; }}
                                                />
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ── CHAT TAB ── */}
                {activeTab === 'chat' && (
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* Info banner */}
                        <div className="px-4 py-2.5 bg-indigo-50 border-b border-indigo-100 flex-shrink-0">
                            <p className="text-[11px] text-indigo-600 font-medium">
                                💬 Chat with the officer handling your complaint. You'll get notified when they reply.
                            </p>
                        </div>

                        {/* Messages area */}
                        <div className="flex-1 overflow-y-auto py-4 space-y-0.5">
                            {msgLoading ? (
                                <div className="flex justify-center items-center h-full pt-10">
                                    <Loader2 size={22} className="animate-spin text-indigo-400" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full gap-2 pt-10 px-6 text-center">
                                    <div className="w-14 h-14 bg-indigo-50 rounded-full flex items-center justify-center mb-1">
                                        <MessageSquare size={22} className="text-indigo-300" />
                                    </div>
                                    <p className="text-sm font-bold text-slate-600">No messages yet</p>
                                    <p className="text-xs text-slate-400 max-w-[200px] leading-relaxed">
                                        Start by sending a message. The assigned officer will be notified.
                                    </p>
                                </div>
                            ) : (
                                messages.map((m) => (
                                    <Bubble key={m._id} msg={m} myId={me._id || me.id} />
                                ))
                            )}
                            <div ref={bottomRef} />
                        </div>

                        {/* Input */}
                        <div className="flex items-end gap-2 px-3 py-3 bg-white border-t border-slate-100 flex-shrink-0">
                            <textarea
                                rows={1}
                                value={text}
                                onChange={e => setText(e.target.value)}
                                onKeyDown={handleKey}
                                placeholder="Type a message… (Enter to send)"
                                className="flex-1 resize-none px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none bg-slate-50 focus:bg-white transition-all"
                                style={{ maxHeight: '96px', lineHeight: '1.4' }}
                            />
                            <button onClick={sendMessage} disabled={!text.trim() || sending}
                                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0">
                                {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

// ══════════════════════════════════════════════════════════
// Main Component
// ══════════════════════════════════════════════════════════
const TrackComplaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [sortCol, setSortCol] = useState('createdAt');
    const [sortDir, setSortDir] = useState('desc');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => { fetchComplaints(); }, []);

    const fetchComplaints = async () => {
        setLoading(true); setError('');
        try {
            const res = await axios.get('/api/complaints/my', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setComplaints(Array.isArray(res.data) ? res.data : []);
        } catch {
            setError('Failed to fetch complaints. Please try again.');
        } finally { setLoading(false); }
    };

    const handleSort = (col) => {
        if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortCol(col); setSortDir('desc'); }
    };

    const filtered = complaints
        .filter(c => {
            if (statusFilter === 'All') return true;
            if (statusFilter === 'In Progress') return ['Assigned', 'In Progress'].includes(c.status);
            return c.status === statusFilter;
        })
        .filter(c => {
            const q = search.toLowerCase();
            return !q || (c.title || '').toLowerCase().includes(q)
                || (c.city || '').toLowerCase().includes(q)
                || (c.category?.name || c.category || '').toLowerCase().includes(q);
        })
        .sort((a, b) => {
            let va = a[sortCol], vb = b[sortCol];
            if (sortCol === 'createdAt') { va = new Date(va); vb = new Date(vb); }
            else { va = (va || '').toString().toLowerCase(); vb = (vb || '').toString().toLowerCase(); }
            return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
        });

    const counts = {
        All: complaints.length,
        Pending: complaints.filter(c => c.status === 'Pending').length,
        'In Progress': complaints.filter(c => ['Assigned', 'In Progress'].includes(c.status)).length,
        Resolved: complaints.filter(c => c.status === 'Resolved').length,
        Transferred: complaints.filter(c => c.status === 'Transferred').length,
    };

    const SortIcon = ({ col }) => (
        <ArrowUpDown size={11} className={`ml-1 flex-shrink-0 ${sortCol === col ? 'text-indigo-500' : 'text-slate-300'}`} />
    );

    return (
        <div className="space-y-6 pb-10">
            {/* ── Header ── */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                        <ListChecks size={18} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">My Complaints</h1>
                        <p className="text-sm text-slate-500">{complaints.length} total submitted</p>
                    </div>
                </div>
                <button onClick={fetchComplaints}
                    className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors self-start sm:self-auto">
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
                </button>
            </motion.div>

            {/* ── Filter + Search ── */}
            <div className="flex flex-wrap items-center gap-2">
                {Object.entries(counts).map(([label, count]) => (
                    <button key={label} onClick={() => setStatusFilter(label)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-200
                            ${statusFilter === label
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                            }`}
                    >
                        {label}
                        <span className={`px-1.5 py-0.5 rounded-lg text-[11px] font-black
                            ${statusFilter === label ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            {count}
                        </span>
                    </button>
                ))}

                <div className="relative ml-auto">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search complaints…"
                        className="pl-9 pr-8 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none w-52 transition-all"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            <X size={13} />
                        </button>
                    )}
                </div>
            </div>

            {/* ── Error ── */}
            {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* ── Table Card ── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 size={32} className="animate-spin text-indigo-500" />
                        <p className="text-sm text-slate-500 font-medium">Loading complaints…</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 px-4 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-1">
                            <FileText size={28} className="text-slate-400" />
                        </div>
                        <p className="text-base font-bold text-slate-700">No complaints found</p>
                        <p className="text-sm text-slate-400 max-w-xs">
                            {search ? `No results for "${search}"` : "You haven't submitted any complaints yet."}
                        </p>
                        {!search && (
                            <Link to="/citizen/raise-complaint"
                                className="mt-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors">
                                Raise a Complaint
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px]">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/80">
                                    {[
                                        { col: 'title', label: 'Complaint' },
                                        { col: 'category', label: 'Category' },
                                        { col: 'city', label: 'City' },
                                        { col: 'status', label: 'Status' },
                                        { col: 'createdAt', label: 'Date' },
                                        { col: null, label: 'Action' },
                                    ].map(({ col, label }) => (
                                        <th key={label}
                                            onClick={() => col && handleSort(col)}
                                            className={`px-4 py-3.5 text-left text-[11px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap
                                                ${col ? 'cursor-pointer hover:text-slate-800 select-none' : ''}`}
                                        >
                                            <span className="flex items-center">
                                                {label}
                                                {col && <SortIcon col={col} />}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.map((c, i) => {
                                    const catName = c.category?.name || c.category || 'Other';
                                    const catMeta = getCatIcon(catName);
                                    const CatIcon = catMeta.icon;
                                    return (
                                        <motion.tr
                                            key={c._id}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.04 }}
                                            className="hover:bg-indigo-50/40 transition-colors group"
                                        >
                                            <td className="px-4 py-4 max-w-[200px]">
                                                <p className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                                                    {c.title || 'Untitled'}
                                                </p>
                                                {c.description && (
                                                    <p className="text-xs text-slate-400 truncate mt-0.5 max-w-[180px]">{c.description}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-7 h-7 rounded-lg ${catMeta.bg} flex items-center justify-center flex-shrink-0`}>
                                                        <CatIcon size={13} className={catMeta.color} />
                                                    </div>
                                                    <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">{catName}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                                    <MapPin size={11} className="text-slate-400" />
                                                    {c.city || '—'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <StatusBadge status={c.status} />
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <p className="text-xs font-semibold text-slate-700">
                                                    {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                                <p className="text-[10px] text-slate-400 mt-0.5">
                                                    {new Date(c.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </td>
                                            <td className="px-4 py-4">
                                                <button
                                                    onClick={() => setSelectedComplaint(c)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100 hover:bg-indigo-100 transition-colors group-hover:shadow-sm"
                                                >
                                                    <Eye size={12} /> View
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* Footer */}
                        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between flex-wrap gap-2">
                            <p className="text-xs text-slate-500 font-medium">
                                Showing <span className="font-bold text-slate-700">{filtered.length}</span> of <span className="font-bold text-slate-700">{complaints.length}</span> complaints
                            </p>
                            <div className="flex gap-1.5 flex-wrap">
                                {Object.keys(STATUS).map(s => {
                                    const cfg = getStatusCfg(s);
                                    const cnt = complaints.filter(c => c.status === s).length;
                                    if (!cnt) return null;
                                    return (
                                        <span key={s} className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} /> {s}: {cnt}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Detail Drawer ── */}
            <AnimatePresence>
                {selectedComplaint && (
                    <DetailDrawer complaint={selectedComplaint} onClose={() => setSelectedComplaint(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default TrackComplaints;

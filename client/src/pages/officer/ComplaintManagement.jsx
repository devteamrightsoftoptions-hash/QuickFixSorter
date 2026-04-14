import React, { useState, useEffect, useRef } from 'react';
import { Filter, Search, MapPin, Calendar, Camera, User, CheckCircle, XCircle, Clock, AlertTriangle, FileText, ArrowRight, X,
    MessageSquare, Send, RefreshCw, ChevronDown, Loader2,
    Building2, Bell
} from 'lucide-react';
import MapPlaceholder from '../../components/MapPlaceholder';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;
const getMe = () => JSON.parse(localStorage.getItem('userInfo') || '{}');


const Bubble = ({ msg, myId }) => {
    const isMine = msg.sender?._id === myId || msg.sender === myId;
    const isSystem = ['status_change', 'transfer', 'assignment'].includes(msg.type);

    if (isSystem) return (
        <div className="flex justify-center my-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-[11px] text-indigo-600 font-medium max-w-[90%] text-center">
                {msg.type === 'transfer' ? '🔁' : msg.type === 'status_change' ? '🔔' : '📋'} {msg.text}
            </div>
        </div>
    );

    return (
        <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2`}>
            {!isMine && (
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 mt-1">
                    {(msg.senderName || 'O')[0].toUpperCase()}
                </div>
            )}
            <div className={`max-w-[75%] ${isMine ? 'order-1' : ''}`}>
                {!isMine && (
                    <p className="text-[10px] font-bold text-slate-400 mb-0.5 ml-1">
                        {msg.senderName} · {msg.senderRole}
                    </p>
                )}
                <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed
                    ${isMine
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                    }`}
                >
                    {msg.text}
                </div>
                <p className={`text-[10px] text-slate-400 mt-0.5 ${isMine ? 'text-right' : 'ml-1'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
    );
};


const ChatPanel = ({ complaintId }) => {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const bottomRef = useRef(null);
    const me = getMe();

    const fetchMessages = async () => {
        try {
            const res = await axios.get(`/api/complaints/${complaintId}/messages`, {
                headers: { Authorization: `Bearer ${me.token}` }
            });
            setMessages(res.data);
        } catch { /* silent */ }
        finally { setLoading(false); }
    };

    useEffect(() => { if (complaintId) { setLoading(true); fetchMessages(); } }, [complaintId]);
    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const send = async () => {
        if (!text.trim() || sending) return;
        setSending(true);
        try {
            const res = await axios.post(`/api/complaints/${complaintId}/messages`,
                { text: text.trim() },
                { headers: { Authorization: `Bearer ${me.token}` } }
            );
            setMessages(p => [...p, res.data]);
            setText('');
        } catch { /* silent */ }
        finally { setSending(false); }
    };

    const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

    return (
        <div className="flex flex-col h-64 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <MessageSquare size={14} className="text-indigo-500" /> Complaint Chat
                </div>
                <button onClick={fetchMessages} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600">
                    <RefreshCw size={12} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
                {loading ? (
                    <div className="flex justify-center items-center h-full">
                        <Loader2 size={18} className="animate-spin text-indigo-400" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-1">
                        <MessageSquare size={20} className="opacity-40" />
                        <p className="text-xs">No messages yet. Start the conversation.</p>
                    </div>
                ) : (
                    messages.map((m) => <Bubble key={m._id} msg={m} myId={me._id || me.id} />)
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex items-end gap-2 px-3 py-2 bg-white border-t border-slate-100">
                <textarea
                    rows={1}
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder="Type a message… (Enter to send)"
                    className="flex-1 resize-none px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none bg-slate-50 focus:bg-white transition-all max-h-24"
                    style={{ lineHeight: '1.4' }}
                />
                <button onClick={send} disabled={!text.trim() || sending}
                    className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0">
                    {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
            </div>
        </div>
    );
};

const ComplaintManagement = () => {
    const [filter, setFilter] = useState('All');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [allComplaints, setAllComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updateStatus, setUpdateStatus] = useState('');
    const [updateNote, setUpdateNote] = useState('');
    const [updating, setUpdating] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState('');
    const [activeTab, setActiveTab] = useState('details'); // 'details' | 'chat'

    // Transfer states
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [transferData, setTransferData] = useState({ targetDepartment: '', transferReason: '', customMessage: '' });
    const [transferring, setTransferring] = useState(false);

    useEffect(() => { fetchComplaints(); fetchDepartments(); }, []);

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get('/api/complaints/departments', { headers: { Authorization: `Bearer ${getToken()}` } });
            setDepartments(res.data);
        } catch { /* silent */ }
    };

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/complaints', { headers: { Authorization: `Bearer ${getToken()}` } });
            setAllComplaints(res.data);
        } catch { /* silent */ }
        finally { setLoading(false); }
    };

    const handleUpdateStatus = async () => {
        if (!selectedComplaint || !updateStatus) return;
        setUpdating(true);
        try {
            const res = await axios.put(`/api/complaints/${selectedComplaint._id}/status`,
                { status: updateStatus, resolutionNotes: updateNote },
                { headers: { Authorization: `Bearer ${getToken()}` } }
            );
            setAllComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? res.data : c));
            setSelectedComplaint(res.data);
            setUpdateStatus(''); setUpdateNote('');
            showToast('✅ Status updated & citizen notified');
        } catch (err) {
            showToast(`❌ ${err.response?.data?.message || 'Failed to update status'}`);
        } finally { setUpdating(false); }
    };

    const handleTransferComplaint = async () => {
        if (!selectedComplaint || !transferData.targetDepartment || !transferData.transferReason) {
            showToast('⚠️ Please fill all required fields'); return;
        }
        setTransferring(true);
        try {
            const res = await axios.put(`/api/complaints/${selectedComplaint._id}/transfer`, transferData,
                { headers: { Authorization: `Bearer ${getToken()}` } }
            );
            setAllComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? res.data.complaint : c));
            setSelectedComplaint(res.data.complaint);
            setTransferData({ targetDepartment: '', transferReason: '', customMessage: '' });
            setShowTransferModal(false);
            showToast('🔁 Complaint transferred & citizen notified');
        } catch (err) {
            showToast(`❌ ${err.response?.data?.message || 'Failed to transfer'}`);
        } finally { setTransferring(false); }
    };

    const filteredComplaints = allComplaints.filter(item => {
        const matchesFilter = filter === 'All' || item.status === filter;
        const q = searchTerm.toLowerCase();
        const matchesSearch = !q || (item._id || '').toLowerCase().includes(q)
            || (item.title || '').toLowerCase().includes(q)
            || (item.category || '').toLowerCase().includes(q)
            || (item.location?.address || '').toLowerCase().includes(q);
        return matchesFilter && matchesSearch;
    });

    const counts = {
        All: allComplaints.length,
        Pending: allComplaints.filter(c => c.status === 'Pending').length,
        'In Progress': allComplaints.filter(c => c.status === 'In Progress').length,
        Resolved: allComplaints.filter(c => c.status === 'Resolved').length,
        Transferred: allComplaints.filter(c => c.status === 'Transferred').length
    };

    const STATUS_CLASSES = {
        Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
        Transferred: 'bg-orange-50 text-orange-700 border-orange-200',
        Rejected: 'bg-red-50 text-red-700 border-red-200',
        Pending: 'bg-amber-50 text-amber-700 border-amber-200',
        Assigned: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };

    return (
        <div className="flex h-[calc(100vh-8rem)] gap-4 relative">

            {/* ── Toast ── */}
            <AnimatePresence>
                {toast && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                        className="fixed top-4 right-4 z-[100] bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl text-sm font-medium">
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ══ LIST PANEL ══ */}
            <div className={`w-full lg:w-[340px] flex-shrink-0 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${selectedComplaint ? 'hidden lg:flex' : 'flex'}`}>
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="font-black text-slate-900 text-base">Complaints Queue</h2>
                        <div className="flex items-center gap-2">
                            <span className="bg-indigo-100 text-indigo-700 text-xs font-black px-2 py-0.5 rounded-full">{filteredComplaints.length}</span>
                            <button onClick={fetchComplaints} className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
                                <RefreshCw size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Filter chips */}
                    <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 hide-scrollbar">
                        {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected', 'Transferred'].map((f) => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5
                                    ${filter === f ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'}`}
                            >
                                {f}
                                <span className={`text-[10px] px-1 rounded-full ${filter === f ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                    {counts[f]}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="text" placeholder="Search by ID, title, area…"
                            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/30">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-400">
                            <Loader2 size={24} className="animate-spin text-indigo-400" />
                            <span className="text-xs font-medium">Loading…</span>
                        </div>
                    ) : filteredComplaints.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-52 text-slate-400 text-center px-4">
                            <FileText size={28} className="text-slate-300 mb-2" />
                            <p className="font-semibold text-slate-600 text-sm">No complaints found</p>
                            <p className="text-xs mt-1">Try changing the filter or search term</p>
                        </div>
                    ) : (
                        filteredComplaints.map((item) => (
                            <div key={item._id} onClick={() => { setSelectedComplaint(item); setActiveTab('details'); }}
                                className={`group p-3.5 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md relative overflow-hidden
                                    ${selectedComplaint?._id === item._id ? 'bg-white border-indigo-500 ring-1 ring-indigo-500 shadow-md' : 'bg-white border-slate-100 hover:border-indigo-200'}`}
                            >
                                <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl
                                    ${item.priority === 'High' || item.priority === 'Critical' ? 'bg-red-500' : item.priority === 'Medium' ? 'bg-orange-400' : 'bg-emerald-400'}`}
                                />
                                <div className="pl-2.5">
                                    <div className="flex justify-between items-start mb-1.5">
                                        <div>
                                            <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase">#{item._id.slice(-6).toUpperCase()}</span>
                                            <h3 className="font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-indigo-700 transition-colors">{item.title || item.category}</h3>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ml-2 flex-shrink-0 ${STATUS_CLASSES[item.status] || STATUS_CLASSES.Pending}`}>
                                            {item.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1.5">
                                        <MapPin size={10} className="flex-shrink-0" />
                                        <span className="truncate">{item.city || item.location?.address || 'N/A'}</span>
                                    </div>
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                            <Clock size={10} /> {new Date(item.createdAt).toLocaleDateString('en-IN')}
                                        </span>
                                        {(item.priority === 'High' || item.priority === 'Critical') && (
                                            <span className="text-[10px] font-bold text-red-600 flex items-center gap-0.5">
                                                <AlertTriangle size={10} /> {item.priority}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ══ DETAIL PANEL ══ */}
            <div className={`flex-1 flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${selectedComplaint ? 'flex' : 'hidden lg:flex'}`}>
                {selectedComplaint ? (
                    <>
                        {/* Mobile back */}
                        <div className="lg:hidden p-3 bg-white border-b border-slate-200 flex items-center gap-2 cursor-pointer" onClick={() => setSelectedComplaint(null)}>
                            <div className="p-1.5 bg-slate-100 rounded-lg"><X size={16} /></div>
                            <span className="font-bold text-slate-700 text-sm">Back to List</span>
                        </div>

                        {/* Complaint header */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-4 flex-shrink-0">
                            <div className="flex justify-between items-start gap-3">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                                            {selectedComplaint.category}
                                        </span>
                                        <span className="text-slate-400 text-[10px] font-mono">
                                            #{selectedComplaint._id.slice(-6).toUpperCase()}
                                        </span>
                                    </div>
                                    <h1 className="text-lg font-black text-white leading-tight truncate">{selectedComplaint.title}</h1>
                                    <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1.5">
                                        <Calendar size={11} /> {new Date(selectedComplaint.createdAt).toLocaleString('en-IN')}
                                        {selectedComplaint.city && <><Building2 size={11} /> {selectedComplaint.city}</>}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-black border flex-shrink-0 ${STATUS_CLASSES[selectedComplaint.status] || STATUS_CLASSES.Pending}`}>
                                    {selectedComplaint.status}
                                </span>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-slate-100 bg-slate-50/50 px-4 gap-0 flex-shrink-0">
                            {[
                                { id: 'details', label: 'Details', icon: FileText },
                                { id: 'chat', label: 'Chat & Messages', icon: MessageSquare },
                            ].map(({ id, label, icon: Icon }) => (
                                <button key={id} onClick={() => setActiveTab(id)}
                                    className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-all -mb-px
                                        ${activeTab === id ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                                >
                                    <Icon size={13} /> {label}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {/* ── DETAILS TAB ── */}
                            {activeTab === 'details' && (
                                <div className="p-5 space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {/* Left col */}
                                        <div className="space-y-5">
                                            {/* Citizen card */}
                                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                                    <User size={11} /> Reported By
                                                </h3>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-full flex items-center justify-center text-white font-black text-base shadow-lg">
                                                        {selectedComplaint.citizen?.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-900">{selectedComplaint.citizen?.name || 'Anonymous'}</p>
                                                        <p className="text-xs text-slate-500">{selectedComplaint.citizen?.phone}</p>
                                                        <p className="text-xs text-slate-400">{selectedComplaint.citizen?.email}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Description */}
                                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</h3>
                                                <p className="text-slate-700 leading-relaxed text-sm">{selectedComplaint.description}</p>
                                            </div>

                                            {/* Transfer info */}
                                            {selectedComplaint.transferredTo && (
                                                <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200">
                                                    <h3 className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                                        <ArrowRight size={11} /> Transfer Info
                                                    </h3>
                                                    <p className="text-sm font-semibold text-orange-800">
                                                        Transferred to: <strong>{selectedComplaint.transferredTo?.name || selectedComplaint.transferredTo}</strong>
                                                    </p>
                                                    {selectedComplaint.transferReason && (
                                                        <p className="text-xs text-orange-600 mt-1">Reason: {selectedComplaint.transferReason}</p>
                                                    )}
                                                    {selectedComplaint.transferMessage && (
                                                        <p className="text-xs text-orange-600 mt-0.5">Message: {selectedComplaint.transferMessage}</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Right col */}
                                        <div className="space-y-5">
                                            {/* Location */}
                                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                                    <MapPin size={11} /> Location
                                                </h3>
                                                <p className="text-sm font-semibold text-slate-800 mb-2 bg-white p-2.5 rounded-lg border border-slate-100">
                                                    {selectedComplaint.location?.address || 'No address details'}
                                                </p>
                                                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedComplaint.location?.address || '')}`}
                                                    target="_blank" rel="noopener noreferrer"
                                                    className="block h-36 rounded-xl overflow-hidden border border-slate-200 relative group">
                                                    <MapPlaceholder />
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500 drop-shadow-lg animate-bounce">
                                                        <MapPin size={28} fill="currentColor" />
                                                    </div>
                                                    <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 rounded text-[10px] font-bold text-slate-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                                        View on Maps ↗
                                                    </div>
                                                </a>
                                            </div>

                                            {/* Evidence */}
                                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                                    <Camera size={11} /> Evidence
                                                </h3>
                                                {selectedComplaint.images?.length > 0 ? (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {selectedComplaint.images.map((img, idx) => {
                                                            const url = img.startsWith('http') ? img : `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img.replace(/\\/g, '/')}`;
                                                            return (
                                                                <a key={idx} href={url} target="_blank" rel="noopener noreferrer"
                                                                    className="relative group rounded-lg overflow-hidden border border-slate-100 aspect-video bg-slate-100 block">
                                                                    <img src={url} alt={`Evidence ${idx + 1}`}
                                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                                        onError={e => { e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-xs text-red-400 bg-red-50">Load Error</div>'; }}
                                                                    />
                                                                </a>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <div className="h-24 bg-white rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-1">
                                                        <Camera size={20} className="opacity-40" />
                                                        <span className="text-xs">No images uploaded</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Update & Transfer section */}
                                    <div className="bg-gradient-to-b from-white to-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                                        <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2 text-sm">
                                            <CheckCircle size={16} className="text-indigo-600" /> Update Status & Resolution
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5 block">New Status</label>
                                                <select value={updateStatus} onChange={e => setUpdateStatus(e.target.value)}
                                                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm">
                                                    <option value="">Select action…</option>
                                                    <option value="In Progress">🟢 Mark as In Progress</option>
                                                    <option value="Resolved">🔵 Mark as Resolved</option>
                                                   
                                                </select>
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5 block">
                                                Resolution Notes <span className="font-normal">(shown to citizen)</span>
                                            </label>
                                            <textarea placeholder="Add resolution notes, progress update, or rejection reason…"
                                                rows="3" value={updateNote} onChange={e => setUpdateNote(e.target.value)}
                                                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm resize-none"
                                            />
                                        </div>
                                        <div className="flex flex-col sm:flex-row justify-end gap-3">
                                            <button onClick={() => setShowTransferModal(true)}
                                                disabled={selectedComplaint?.status === 'Transferred'}
                                                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-200 hover:bg-orange-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                                <ArrowRight size={15} /> Transfer to Other Dept
                                            </button>
                                            <button onClick={handleUpdateStatus} disabled={updating || !updateStatus}
                                                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                                {updating ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />}
                                                {updating ? 'Updating…' : 'Post Update'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ── CHAT TAB ── */}
                            {activeTab === 'chat' && (
                                <div className="p-5 space-y-4">
                                    <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-sm text-indigo-700">
                                        <p className="font-bold mb-1 flex items-center gap-2"><Bell size={14} /> Messaging</p>
                                        <p className="text-xs">Messages sent here are visible to the citizen. They will receive a push notification for each message. System events (transfers, status changes) appear automatically.</p>
                                    </div>
                                    <ChatPanel key={selectedComplaint._id} complaintId={selectedComplaint._id} />
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-200">
                            <FileText size={36} className="text-slate-300" />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 mb-1">No Complaint Selected</h3>
                        <p className="text-slate-500 max-w-xs text-sm">Select a complaint from the queue to view details, chat with the citizen, or transfer to another department.</p>
                    </div>
                )}

                {/* ── Transfer Modal ── */}
                <AnimatePresence>
                    {showTransferModal && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                            onClick={() => setShowTransferModal(false)}
                        >
                            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                                onClick={e => e.stopPropagation()}
                                className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                            >
                                {/* Modal header */}
                                <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-white font-black text-lg">Transfer Complaint</h2>
                                        <p className="text-orange-100 text-xs">The citizen will be notified automatically</p>
                                    </div>
                                    <button onClick={() => setShowTransferModal(false)}
                                        className="p-1.5 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-colors">
                                        <X size={16} />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4">
                                    {/* Target dept */}
                                    <div>
                                        <label className="block text-xs font-black text-slate-700 mb-1.5 uppercase tracking-wider">
                                            Target Department <span className="text-red-500">*</span>
                                        </label>
                                        <select value={transferData.targetDepartment}
                                            onChange={e => setTransferData({ ...transferData, targetDepartment: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-slate-50">
                                            <option value="">Select department…</option>
                                            {departments.filter(d => d._id !== selectedComplaint?.department?._id).map(d => (
                                                <option key={d._id} value={d._id}>{d.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Reason */}
                                    <div>
                                        <label className="block text-xs font-black text-slate-700 mb-1.5 uppercase tracking-wider">
                                            Transfer Reason <span className="text-red-500">*</span>
                                        </label>
                                        <select value={transferData.transferReason}
                                            onChange={e => setTransferData({ ...transferData, transferReason: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-slate-50">
                                            <option value="">Select reason…</option>
                                            <option value="Wrong department assigned">Wrong department assigned</option>
                                            <option value="Requires specialized expertise">Requires specialized expertise</option>
                                            <option value="Jurisdiction issue">Jurisdiction issue</option>
                                            <option value="Resource constraints">Resource constraints</option>
                                            <option value="Other">Other (specify in message)</option>
                                        </select>
                                    </div>

                                    {/* Custom message */}
                                    <div>
                                        <label className="block text-xs font-black text-slate-700 mb-1.5 uppercase tracking-wider">
                                            Message to Citizen <span className="text-slate-400 font-normal">(optional)</span>
                                        </label>
                                        <textarea placeholder="Add a personal message explaining the transfer to the citizen…"
                                            rows="3"
                                            value={transferData.customMessage}
                                            onChange={e => setTransferData({ ...transferData, customMessage: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none text-sm bg-slate-50"
                                        />
                                    </div>

                                    <div className="bg-orange-50 p-3 rounded-xl border border-orange-200 text-xs text-orange-700">
                                        <strong>What happens next:</strong> Complaint is assigned to the new department, a system message appears in the chat, and the citizen receives a notification.
                                    </div>
                                </div>

                                <div className="flex gap-3 px-6 pb-6">
                                    <button onClick={() => setShowTransferModal(false)}
                                        className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                                        Cancel
                                    </button>
                                    <button onClick={handleTransferComplaint}
                                        disabled={transferring || !transferData.targetDepartment || !transferData.transferReason}
                                        className="flex-1 py-2.5 bg-orange-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-200 hover:bg-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                                        {transferring ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                                        {transferring ? 'Transferring…' : 'Transfer Complaint'}
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ComplaintManagement;

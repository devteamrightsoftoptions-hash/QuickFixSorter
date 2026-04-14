import React, { useState, useEffect, useRef } from 'react';
import { Navigation, MapPin, Phone, Send, CheckCircle, ShieldAlert, AlertCircle, Activity, Clock, FileText, BarChart3, PieChart, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { toast } from 'react-toastify';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const LiveTracking = () => {
    const { id } = useParams();
    const [status, setStatus] = useState('En Route');
    const [sosData, setSosData] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [stats, setStats] = useState(null);
    const pollingInterval = useRef(null);
    const locationInterval = useRef(null);
    const chatPollingInterval = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (id) {
            // Mission view: load mission data immediately
            fetchSOSById(id);
            startLocationUpdates();
        } else {
            // Analytics dashboard: no active mission in URL
            fetchStats();
            setLoading(false);
        }
        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
            if (locationInterval.current) clearInterval(locationInterval.current);
            if (chatPollingInterval.current) clearInterval(chatPollingInterval.current);
        };
    }, [id]);

    const fetchSOSById = async (sosId) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get(`/api/sos/${sosId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = response.data;
            setSosData(data);
            setStatus(data.status === 'Responding' ? 'En Route' : data.status);
            startPolling(sosId);
        } catch (error) {
            console.error('Error fetching SOS by ID:', error);
            setError('Failed to load mission data.');
        } finally {
            setLoading(false);
        }
    };

    const fetchAssignedSOS = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get('/api/sos/assigned', {
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = response.data;
            if (data && data.length > 0) {
                const active = data[0]; 
                setSosData(active);
                setStatus(active.status === 'Responding' ? 'En Route' : active.status);
                startPolling(active._id);
            }
        } catch (error) {
            console.error('Error fetching assigned SOS:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) return;
            const response = await axios.get('/api/sos/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const startPolling = (id) => {
        if (pollingInterval.current) clearInterval(pollingInterval.current);
        if (chatPollingInterval.current) clearInterval(chatPollingInterval.current);

        pollingInterval.current = setInterval(async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;
                const response = await axios.get(`/api/sos/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSosData(response.data);
                if (response.data.status === 'Resolved') {
                    clearInterval(pollingInterval.current);
                    clearInterval(locationInterval.current);
                    clearInterval(chatPollingInterval.current);
                    await fetchStats();
                    setStatus('Resolved');
                }
            } catch (error) {
                console.error('Mission polling error:', error);
            }
        }, 5000);

        chatPollingInterval.current = setInterval(() => fetchMessages(id), 3000);
    };

    const fetchMessages = async (id) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get(`/api/chat/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const messages = response.data.map(m => ({
                id: m._id,
                sender: m.sender?.name || 'User',
                text: m.text,
                self: m.sender?._id === userInfo._id || m.sender === userInfo._id
            }));
            setChatMessages(messages);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const startLocationUpdates = () => {
        if (!navigator.geolocation) return;

        locationInterval.current = setInterval(() => {
            navigator.geolocation.getCurrentPosition(async (position) => {
                try {
                    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                    const token = userInfo.token;
                    await axios.put('/api/sos/rescue/update-status', {
                        location: {
                            coordinates: [position.coords.longitude, position.coords.latitude]
                        }
                    }, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                } catch (error) {
                    console.error('Error updating rescue location:', error);
                }
            }, null, { enableHighAccuracy: true });
        }, 10000); 
    };

    const updateStatus = async (newStatus) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (newStatus === 'Resolved') {
                await axios.put(`/api/sos/${sosData._id}/resolve`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                clearInterval(pollingInterval.current);
                clearInterval(locationInterval.current);
                clearInterval(chatPollingInterval.current);
                await fetchStats();
            } else {
                await axios.put(`/api/sos/${sosData._id}/status`, { status: newStatus }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            setStatus(newStatus);
            toast.success(`Mission status updated to ${newStatus}`);
        } catch (error) {
            console.error('Error updating mission status:', error);
            toast.error('Failed to update mission status');
        }
    };

    const handleSendMessage = async () => {
        if (!messageInput.trim() || !sosData) return;

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            await axios.post('/api/chat', {
                sosId: sosData._id,
                text: messageInput
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessageInput('');
            fetchMessages(sosData._id);
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    // Error state rendering
    if (error) return (
        <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-8">
            <div className="bg-red-50 border border-red-100 p-12 rounded-[2.5rem] text-center max-w-md shadow-2xl shadow-red-500/10">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <AlertCircle size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">Mission Access Failed</h2>
                <p className="text-slate-500 font-medium leading-relaxed mb-8">{error}</p>
                <button
                    onClick={() => { setError(''); setLoading(true); id ? fetchSOSById(id) : fetchStats(); }}
                    className="w-full py-4 bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-900 transition-all shadow-xl shadow-red-500/20"
                >
                    Retry Connection
                </button>
            </div>
        </div>
    );

    // If URL has an ID but data hasn't loaded yet, show a brief skeleton
    if (id && loading) return (
        <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Loading Mission Data...</p>
            </div>
        </div>
    );

    // DASHBOARD VIEW - only shown when no id in URL
    if (!id) {
        return (
            <div className="space-y-8 animate-in fade-in duration-500 pb-12">
                <header className="flex justify-between items-center bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Rescue Mission Command</h1>
                        <p className="text-slate-500 font-medium">Real-time Analytics & Performance Overview</p>
                    </div>
                    <div className="flex items-center gap-3 px-6 py-3 bg-indigo-50 text-indigo-700 rounded-2xl font-bold">
                        <Activity size={20} className="animate-pulse" />
                        SYSTEM STANDBY
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Total SOS Alerts</p>
                        <h3 className="text-4xl font-black text-slate-900">{stats?.stats?.total || 0}</h3>
                        <div className="mt-4 flex items-center text-xs text-slate-500 gap-1 font-bold">
                            <FileText size={12} /> Lifeterm requests
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-l-4 border-l-green-500">
                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Resolved Missions</p>
                        <h3 className="text-4xl font-black text-slate-900">{stats?.stats?.resolved || 0}</h3>
                        <div className="mt-4 flex items-center text-xs text-green-600 gap-1 font-bold">
                            <CheckCircle size={12} /> {Math.round((stats?.stats?.resolved / stats?.stats?.total) * 100 || 0)}% Success Rate
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-l-4 border-l-orange-500">
                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Response Time</p>
                        <h3 className="text-4xl font-black text-slate-900 text-orange-600">{stats?.stats?.avgResponseTime || 0}<span className="text-sm font-bold text-slate-400 ml-1">mins</span></h3>
                        <div className="mt-4 flex items-center text-xs text-slate-500 gap-1 font-bold">
                            <Clock size={12} /> Avg mission duration
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-l-4 border-l-red-500">
                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">False Alarms</p>
                        <h3 className="text-4xl font-black text-slate-900 text-red-500">{stats?.stats?.falseAlarms || 0}</h3>
                        <div className="mt-4 flex items-center text-xs text-red-400 gap-1 font-bold">
                            <ShieldAlert size={12} /> Verification required
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-2">
                            <PieChart className="text-indigo-500" /> SOS Category Distribution
                        </h3>
                        <div className="h-[300px] flex items-center justify-center">
                            <Doughnut 
                                data={{
                                    labels: stats?.categoryStats?.map(s => s._id || 'General') || [],
                                    datasets: [{
                                        data: stats?.categoryStats?.map(s => s.total) || [],
                                        backgroundColor: ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#64748b'],
                                        borderWidth: 0,
                                        cutout: '75%'
                                    }]
                                }}
                                options={{
                                    plugins: { legend: { position: 'right' } },
                                    maintainAspectRatio: false
                                }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-2">
                            <BarChart3 className="text-indigo-500" /> Resolution Performance
                        </h3>
                        <div className="h-[300px]">
                            <Bar 
                                data={{
                                    labels: stats?.categoryStats?.map(s => s._id || 'General') || [],
                                    datasets: [
                                        {
                                            label: 'Total',
                                            data: stats?.categoryStats?.map(s => s.total) || [],
                                            backgroundColor: '#e2e8f0',
                                            borderRadius: 8
                                        },
                                        {
                                            label: 'Resolved',
                                            data: stats?.categoryStats?.map(s => s.resolved) || [],
                                            backgroundColor: '#6366f1',
                                            borderRadius: 8
                                        }
                                    ]
                                }}
                                options={{
                                    scales: { y: { beginAtZero: true } },
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } }
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <FileText className="text-slate-400" /> Recent Mission Audit
                        </h3>
                        <button onClick={() => navigate('/rescue/requests')} className="text-sm font-bold text-indigo-600 hover:underline">
                            View Live Queue →
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Victim / Citizen</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Type</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Date</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {stats?.recentActivity?.map((act, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600 text-xs">
                                                    {act.citizen?.name?.[0] || 'G'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm">{act.citizen?.name || 'Guest User'}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold">{act.citizen?.phone || 'Emergency Line'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg italic">
                                                {act.emergencyType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                                                act.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                                act.status === 'Active' ? 'bg-red-100 text-red-700 animate-pulse' :
                                                'bg-indigo-100 text-indigo-700'
                                            }`}>
                                                {act.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-slate-400">
                                            {new Date(act.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => navigate(`/rescue/sos/${act._id}`)}
                                                className="text-xs font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-widest"
                                            >
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // MISSION VIEW (Tracking an active SOS)
    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6 animate-in slide-in-from-bottom duration-500">

            {/* LEFT: Victim Info Panel */}
            <div className="w-full lg:w-[400px] flex flex-col gap-5 overflow-y-auto scrollbar-hide">
                {/* Victim Header */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-4 mb-5">
                        <div className="bg-red-600 text-white p-4 rounded-3xl shadow-xl shadow-red-500/30 shrink-0">
                            <ShieldAlert size={28} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-black text-slate-900 text-xl truncate">{sosData?.emergencyType}</h2>
                            <p className="text-slate-500 text-sm font-medium truncate">{sosData?.callerName || sosData?.citizen?.name || 'Emergency Caller'}</p>
                            <p className="text-indigo-600 text-xs font-bold flex items-center gap-1 mt-0.5">
                                <Phone size={11} /> {sosData?.phoneNumber || sosData?.citizen?.phone || 'No Phone'}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                            <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mb-1">Alert Description</p>
                            <p className="text-sm text-red-700 font-bold leading-relaxed">{sosData?.description || 'No description provided'}</p>
                        </div>

                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1 flex items-center gap-1">
                                <MapPin size={10} /> Reported Address
                            </p>
                            <p className="text-sm text-slate-700 font-bold leading-relaxed">{sosData?.location?.address || 'Address not available'}</p>
                            <p className="text-[10px] text-slate-400 mt-1 font-mono">
                                GPS: {sosData?.location?.coordinates[1]?.toFixed(6)}, {sosData?.location?.coordinates[0]?.toFixed(6)}
                            </p>
                        </div>

                        {sosData?.images?.length > 0 && (
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">Evidence Images</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {sosData.images.map((img, idx) => (
                                        <img
                                            key={idx}
                                            src={`http://localhost:5000/${img.replace(/\\/g, '/')}`}
                                            alt="Evidence"
                                            className="w-full h-24 object-cover rounded-xl border border-slate-200"
                                            onError={(e) => e.target.style.display = 'none'}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div className="text-center bg-slate-100 rounded-2xl p-3 border border-slate-200">
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider">Reported At</p>
                                <p className="font-bold text-slate-900 text-sm mt-1">
                                    {sosData?.createdAt ? new Date(sosData.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                </p>
                            </div>
                            <div className="text-center bg-indigo-50 rounded-2xl p-3 border border-indigo-100">
                                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-wider">Status</p>
                                <p className="font-black text-indigo-600 text-sm italic mt-1">{status || 'TRACKING...'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CENTER: Map + Open Map Button */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
                {/* Map Background */}
                <div className="flex-1 bg-slate-200 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center p-8">
                    <MapPin className="text-red-600 animate-bounce mb-4" size={56} />
                    <h2 className="text-slate-900 font-black text-2xl uppercase tracking-tight mb-2">Live Victim Location</h2>
                    <p className="text-slate-500 font-medium text-sm mb-2 max-w-xs">
                        Victim coordinates locked. Navigate using Google Maps.
                    </p>
                    <p className="font-mono text-indigo-700 font-bold text-sm bg-white/80 px-4 py-2 rounded-xl mb-6">
                        {sosData?.location?.coordinates[1]?.toFixed(6)}, {sosData?.location?.coordinates[0]?.toFixed(6)}
                    </p>

                    {/* ─── PRIMARY MAP BUTTON ─── */}
                    <a
                        href={`https://www.google.com/maps?q=${sosData?.location?.coordinates[1]},${sosData?.location?.coordinates[0]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full max-w-sm py-5 bg-indigo-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-2xl shadow-indigo-500/40 flex items-center justify-center gap-3 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                    >
                        <Navigation size={22} /> Open Google Maps
                    </a>

                    <button
                        onClick={() => navigate('/rescue/tracking')}
                        className="mt-3 w-full max-w-sm py-3 bg-white/80 backdrop-blur border border-slate-200 text-slate-600 font-bold text-xs rounded-xl hover:bg-white transition-all"
                    >
                        ← Back to Analytics
                    </button>
                </div>
            </div>

            {/* RIGHT: Mission Control + Chat */}
            <div className="w-full lg:w-96 flex flex-col gap-6">
                {/* Status Controls */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                        Mission Control
                    </h3>
                    <div className="space-y-4">
                        <button
                            onClick={() => updateStatus('Responding')}
                            disabled={status === 'Resolved'}
                            className={`w-full py-4 rounded-2xl font-black text-sm border transition-all flex items-center justify-center gap-3 ${status === 'Responding' ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-500/40' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <Navigation size={20} /> ON THE WAY
                        </button>
                        <button
                            onClick={() => updateStatus('Arrived')}
                            disabled={status === 'Resolved'}
                            className={`w-full py-4 rounded-2xl font-black text-sm border transition-all flex items-center justify-center gap-3 ${status === 'Arrived' ? 'bg-orange-500 text-white border-orange-500 shadow-xl shadow-orange-500/40' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <MapPin size={20} /> ARRIVED AT SPOT
                        </button>
                        <button
                            onClick={() => updateStatus('Resolved')}
                            disabled={status === 'Resolved'}
                            className={`w-full py-4 rounded-2xl font-black text-sm border transition-all flex items-center justify-center gap-3 ${status === 'Resolved' ? 'bg-green-600 text-white border-green-600 shadow-xl shadow-green-500/40' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <CheckCircle size={20} /> MISSION RESOLVED
                        </button>
                    </div>
                </div>

                {/* Real-time Chat Container */}
                <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col h-[400px]">
                    <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-4 flex items-center gap-2 px-2">
                        <AlertCircle size={14} className="text-red-500" />
                        Victim Comms
                    </h3>

                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide px-2">
                        {chatMessages.length > 0 ? (
                            chatMessages.map(msg => (
                                <div key={msg.id} className={`flex gap-3 ${msg.self ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${msg.self ? 'bg-slate-900 text-white' : 'bg-red-100 text-red-600'
                                        }`}>
                                        {msg.sender?.[0] || 'U'}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-xs max-w-[85%] shadow-sm leading-relaxed ${msg.self
                                        ? 'bg-slate-900 text-white rounded-tr-none'
                                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 italic">
                                <AlertCircle size={24} className="opacity-20" />
                                <p className="text-[10px] font-bold uppercase tracking-widest">No messages yet</p>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                        <input
                            type="text"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="Message victim..."
                            className="flex-1 bg-transparent p-3 focus:outline-none text-xs font-bold placeholder:text-slate-300"
                        />
                        <button
                            onClick={handleSendMessage}
                            className="p-3 bg-red-600 text-white rounded-xl hover:bg-slate-900 transition-all shadow-lg shadow-red-500/20"
                        >
                            <Send size={16} />
                        </button>
                    </div>

                    <a 
                        href={`tel:${sosData?.phoneNumber || sosData?.citizen?.phone}`}
                        className="mt-4 w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-black transition-all no-underline"
                    >
                        <Phone size={14} /> CALL VICTIM
                    </a>
                </div>
            </div>
        </div>
    );
};

export default LiveTracking;

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Power, MapPin, Activity, Navigation, AlertTriangle, CheckCircle, ShieldAlert, Clock, Phone, Send } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RescueDashboardHome = () => {
    const [isOnline, setIsOnline] = useState(true);
    const [activeSOS, setActiveSOS] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showActivation, setShowActivation] = useState(true);
    const navigate = useNavigate();

    const alarmIntervalRef = useRef(null);
    const audioContextRef = useRef(null);
    const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    // ─── Shared siren engine from Hub ───────────────────────────────
    const buildSirenCycle = (audioCtx, startTime, volume = 0.15) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const oscLow = audioCtx.createOscillator();
        const gainLow = audioCtx.createGain();

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        oscLow.connect(gainLow);
        gainLow.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, startTime);
        osc.frequency.linearRampToValueAtTime(920, startTime + 0.55);
        osc.frequency.linearRampToValueAtTime(660, startTime + 1.1);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(volume, startTime + 0.05);
        gain.gain.setValueAtTime(volume, startTime + 0.95);
        gain.gain.linearRampToValueAtTime(0, startTime + 1.1);

        oscLow.type = 'square';
        oscLow.frequency.setValueAtTime(80, startTime);
        gainLow.gain.setValueAtTime(0, startTime);
        gainLow.gain.linearRampToValueAtTime(volume * 0.25, startTime + 0.05);
        gainLow.gain.setValueAtTime(volume * 0.25, startTime + 0.95);
        gainLow.gain.linearRampToValueAtTime(0, startTime + 1.1);

        osc.start(startTime);
        osc.stop(startTime + 1.1);
        oscLow.start(startTime);
        oscLow.stop(startTime + 1.1);
    };

    const stopAlarm = () => {
        if (alarmIntervalRef.current) {
            clearInterval(alarmIntervalRef.current);
            alarmIntervalRef.current = null;
        }
        if (audioContextRef.current) {
            try {
                if (audioContextRef.current.state !== 'closed') {
                    audioContextRef.current.close();
                }
            } catch (e) {}
            audioContextRef.current = null;
        }
        setIsAlarmPlaying(false);
    };

    const playAlarm = () => {
        if (alarmIntervalRef.current || isAlarmPlaying || isMuted) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const audioCtx = new AudioContext();
            audioContextRef.current = audioCtx;

            buildSirenCycle(audioCtx, audioCtx.currentTime, 0.15);
            alarmIntervalRef.current = setInterval(() => {
                if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
                    stopAlarm();
                    return;
                }
                buildSirenCycle(audioCtx, audioCtx.currentTime, 0.15);
            }, 1300);
            setIsAlarmPlaying(true);
        } catch (e) {
            console.error('Alarm Error:', e);
            stopAlarm();
        }
    };

    useEffect(() => {
        const resumeAudio = () => {
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume().catch(err => console.error('Audio resume failed:', err));
            }
        };
        document.addEventListener('click', resumeAudio);
        return () => {
            document.removeEventListener('click', resumeAudio);
            stopAlarm();
        };
    }, []);

    const fetchDashboardData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) return;

            const [sosRes, statsRes] = await Promise.all([
                axios.get('/api/sos/active', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/sos/stats', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const currentRequests = sosRes.data;
            setActiveSOS(currentRequests);
            setStats(statsRes.data);

            const activeCount = currentRequests.filter(r => r.status === 'Active').length;
            if (activeCount > 0) {
                playAlarm();
            } else {
                stopAlarm();
            }
        } catch (error) {
            console.error('Dashboard Fetch Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleActivate = () => {
        setShowActivation(false);
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 5000);
        return () => clearInterval(interval);
    };

    useEffect(() => {
        // Start data polling only after activation
        if (!showActivation) {
            fetchDashboardData();
            const interval = setInterval(fetchDashboardData, 5000);
            return () => clearInterval(interval);
        }
    }, [showActivation]);

    const handleAccept = async (id) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            await axios.put(`/api/sos/${id}/accept`, {}, { headers: { Authorization: `Bearer ${token}` } });
            fetchDashboardData();
        } catch (error) { alert('Failed to accept mission'); }
    };

    const activeMission = activeSOS.find(s => ['Responding', 'Arrived'].includes(s.status));

    // Activation splash — shown on every page open (needed for browser audio policy)
    if (showActivation) {
        return createPortal(
            <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-300">
                {/* Pulsing rings */}
                <div className="relative flex items-center justify-center mb-12">
                    <span className="absolute w-48 h-48 rounded-full border-4 border-red-500/20 animate-ping" />
                    <span className="absolute w-32 h-32 rounded-full border-4 border-red-500/30 animate-ping" style={{ animationDelay: '0.3s' }} />
                    <div className="relative w-24 h-24 bg-red-600 rounded-full flex items-center justify-center shadow-2xl shadow-red-500/50">
                        <ShieldAlert size={48} className="text-white" />
                    </div>
                </div>

                <p className="text-red-500 font-black text-xs uppercase tracking-[0.5em] mb-4">Rescue Operations System</p>
                <h1 className="text-5xl font-black text-white tracking-tight mb-4">
                    RESCUE TEAM <span className="text-red-500">HUB</span>
                </h1>
                <p className="text-slate-400 text-sm font-bold mb-16 max-w-sm">
                    Real-time emergency dispatch and mission command center. Click to activate your session.
                </p>

                <button
                    onClick={handleActivate}
                    className="relative px-16 py-6 bg-red-600 text-white font-black text-sm uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-red-500/40 hover:bg-red-500 hover:scale-105 active:scale-95 transition-all group overflow-hidden"
                >
                    <span className="absolute inset-0 bg-white/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    🚨 ACTIVATE DASHBOARD
                </button>

                <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest mt-8">
                    Session activation required for monitoring
                </p>
            </div>,
            document.body
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            <header className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">Rescue Team <span className="text-red-600 not-italic">HUB</span></h1>

                    <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mt-1">Mobile Response Unit • Priority Alpha</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl transition-all font-black text-xs tracking-widest ${isOnline ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></span>
                        {isOnline ? 'SYSTEM ACTIVE' : 'OFFLINE'}
                    </div>
                    <button onClick={() => setIsOnline(!isOnline)} className={`p-4 rounded-2xl transition-all ${isOnline ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                        <Power size={22} />
                    </button>
                    {isAlarmPlaying && audioContextRef.current?.state === 'suspended' && (
                        <button
                            onClick={() => {
                                audioContextRef.current.resume();
                            }}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black tracking-widest flex items-center gap-2 animate-pulse shadow-xl shadow-indigo-500/40"
                        >
                            🔊 ENABLE SIREN
                        </button>
                    )}
                    {isAlarmPlaying && audioContextRef.current?.state === 'running' && (
                        <button
                            onClick={() => {
                                setIsMuted(true);
                                stopAlarm();
                            }}
                            className="bg-red-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black tracking-widest flex items-center gap-2 animate-bounce shadow-xl shadow-red-500/40"
                        >
                            SILENCE ALARM
                        </button>
                    )}
                    {!isAlarmPlaying && activeSOS.filter(r => r.status === 'Active').length > 0 && isMuted && (
                        <button
                            onClick={() => {
                                setIsMuted(false);
                                playAlarm();
                            }}
                            className="bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl text-[10px] font-black tracking-widest flex items-center gap-2 hover:bg-slate-200 transition-all"
                        >
                            UNMUTE ALERTS
                        </button>
                    )}
                </div>
            </header>

            {/* Top Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Live Alerts</p>
                    <h3 className="text-4xl font-black text-slate-900">{activeSOS.length}</h3>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm border-l-4 border-l-green-500">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Resolved</p>
                    <h3 className="text-4xl font-black text-slate-900">{stats?.stats?.resolved || 0}</h3>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm border-l-4 border-l-orange-500">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Success Rate</p>
                    <h3 className="text-4xl font-black text-slate-900">{Math.round((stats?.stats?.resolved / stats?.stats?.total) * 100 || 0)}%</h3>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm border-l-4 border-l-indigo-500">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Managed</p>
                    <h3 className="text-4xl font-black text-slate-900">{stats?.stats?.total || 0}</h3>
                </div>
            </div>

            {activeMission && (
                <div className="bg-slate-950 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
                        <Activity size={180} className="text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-8 text-center lg:text-left">
                            <div className="p-6 bg-red-600 text-white rounded-[2rem] shadow-2xl shadow-red-500/40 animate-pulse">
                                <Activity size={40} />
                            </div>
                            <div>
                                <p className="text-red-500 font-black text-xs uppercase tracking-[0.4em] mb-2">Active Engagement</p>
                                <h2 className="text-4xl font-black text-white tracking-tight">
                                    {activeMission.status} <span className="text-slate-700 mx-3">|</span> <span className="text-slate-400">Tracking Victim</span>
                                </h2>
                                <p className="text-slate-500 text-sm mt-2 font-bold flex items-center justify-center lg:justify-start gap-2">
                                    <MapPin size={16} /> Incident Site: {activeMission.location?.address || 'GPS Coordinates Protected'}
                                </p>
                            </div>
                        </div>
                        <button onClick={() => navigate(`/rescue/sos/${activeMission._id}`)} className="px-12 py-6 bg-white text-slate-900 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-100 transition-all shadow-white/10 shadow-2xl">
                            Command Mission
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-10 pb-8 border-b border-slate-50">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Mission Queue</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Global Incident Feed</p>
                    </div>
                    <div className="bg-indigo-50 text-indigo-700 px-6 py-3 rounded-2xl font-black text-xs tracking-widest animate-pulse">
                        {activeSOS.length} LIVE ALERTS
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 text-center">
                        <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-400 font-black uppercase text-xs tracking-widest">establishing uplink...</p>
                    </div>
                ) : activeSOS.length === 0 ? (
                    <div className="py-24 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                        <ShieldAlert size={64} className="text-slate-200 mx-auto mb-6" />
                        <h4 className="text-xl font-black text-slate-400 uppercase tracking-widest">Sector Secured</h4>
                        <p className="text-slate-400 text-sm font-bold mt-2">No active SOS requests in your vicinity.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {activeSOS.map(sos => (
                            <div key={sos._id} className="bg-white border-2 border-slate-50 rounded-[2rem] p-8 hover:border-red-500/20 hover:shadow-2xl hover:shadow-red-500/5 transition-all group">
                                <div className="flex justify-between items-start mb-6">
                                    <span className="bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">SOS ALERT</span>
                                    <span className="text-xs font-black text-slate-300 group-hover:text-red-400 transition-colors">
                                        {new Date(sos.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <h4 className="text-2xl font-black text-slate-900 mb-2 truncate">{sos.emergencyType}</h4>
                                <p className="text-slate-500 text-sm mb-6 line-clamp-2 font-medium italic">"{sos.description || 'No additional details provided'}"</p>
                                
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-start gap-3 text-slate-600">
                                        <MapPin size={18} className="shrink-0 text-slate-400" />
                                        <p className="text-xs font-bold leading-relaxed">{sos.location?.address || 'Restricted Location'}</p>
                                    </div>
                                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <Phone size={16} className="text-slate-400" />
                                        <span className="text-xs font-black text-slate-900">{sos.phoneNumber || sos.citizen?.phone || 'ANONYMOUS'}</span>
                                    </div>
                                </div>

                                {sos.status === 'Active' ? (
                                    <div className="pt-4">
                                        <button onClick={() => handleAccept(sos._id)} className="w-full py-4 bg-red-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xl shadow-red-500/20 hover:bg-red-700 hover:-translate-y-0.5 transition-all">Accept Mission</button>
                                    </div>
                                ) : (
                                    <button onClick={() => navigate(`/rescue/sos/${sos._id}`)} className="w-full py-4 bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-black transition-all">Open Tracker</button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RescueDashboardHome;

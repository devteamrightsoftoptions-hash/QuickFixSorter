import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Phone, MapPin, Send, ShieldAlert, AlertTriangle, X, Navigation, Activity, Siren, Zap, CheckCircle, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { locationService } from '../../services/locationService';

// ── Instant SOS Button ────────────────────────────────────
const InstantSOSButton = ({ onFire, disabled }) => {
    const [fired, setFired] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleClick = async () => {
        if (disabled || loading || fired) return;

        setLoading(true);
        try {
            await onFire();
            setFired(true);
            setTimeout(() => {
                setFired(false);
                setLoading(false);
            }, 3000);
        } catch (error) {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-3 select-none">
            {/* Label */}
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-orange-600">
                <AlertTriangle size={15} className="animate-pulse" />
                Instant SOS — Click to Activate
                <AlertTriangle size={15} className="animate-pulse" />
            </div>

            {/* Button */}
            <motion.button
                onClick={handleClick}
                disabled={disabled || loading || fired}
                whileHover={{ scale: fired ? 1 : 1.05 }}
                whileTap={{ scale: fired ? 1 : 0.95 }}
                className={`relative w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-2xl border-4 transition-all
                    ${fired
                        ? 'bg-green-500 border-green-400 shadow-green-300 cursor-not-allowed'
                        : loading
                            ? 'bg-yellow-500 border-yellow-400 shadow-yellow-300 cursor-wait'
                            : 'bg-orange-600 border-orange-400 shadow-orange-300 hover:bg-orange-700 cursor-pointer'
                    }`}
            >
                {/* Pulse effect when not fired */}
                {!fired && !loading && (
                    <div className="absolute inset-0 rounded-full bg-orange-400 animate-ping opacity-20"></div>
                )}

                {loading ? (
                    <>
                        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mb-2"></div>
                        <span className="text-white text-[10px] font-black uppercase tracking-wide">Sending...</span>
                    </>
                ) : fired ? (
                    <>
                        <CheckCircle size={25} className="text-white" />
                        <span className="text-white text-[10px] font-black mt-1 uppercase tracking-wide">Sent!</span>
                    </>
                ) : (
                    <>
                        <AlertTriangle size={25} className="text-white" />
                        <span className="text-white text-[10px] font-black mt-1 uppercase tracking-widest">CLICK</span>
                    </>
                )}
            </motion.button>

            {/* Status text */}
            <div className="h-5 text-center">
                {loading && <p className="text-xs text-orange-600 font-black animate-pulse">Sending emergency alert...</p>}
                {fired && <p className="text-xs text-green-600 font-black">🚨 Emergency alert dispatched!</p>}
                {!loading && !fired && (
                    <p className="text-[11px] text-slate-400">Click for immediate emergency response</p>
                )}
            </div>
        </div>
    );
};

// ── Quick Alert Hold Button ────────────────────────────────
const HOLD_DURATION = 3000; // ms to hold

const QuickAlertButton = ({ onFire, disabled }) => {
    const [holding, setHolding] = useState(false);
    const [progress, setProgress] = useState(0);       // 0–100
    const [fired, setFired] = useState(false);
    const [cancelled, setCancelled] = useState(false);
    const holdStart = useRef(null);
    const raf = useRef(null);
    const timerRef = useRef(null);

    const tick = useCallback(() => {
        if (!holdStart.current) return;
        const elapsed = Date.now() - holdStart.current;
        const pct = Math.min((elapsed / HOLD_DURATION) * 100, 100);
        setProgress(pct);
        if (pct < 100) {
            raf.current = requestAnimationFrame(tick);
        } else {
            // Fired!
            setFired(true);
            setHolding(false);
            onFire();
            timerRef.current = setTimeout(() => { setFired(false); setProgress(0); }, 2000);
        }
    }, [onFire]);

    const startHold = () => {
        if (disabled || fired) return;
        setCancelled(false);
        setHolding(true);
        holdStart.current = Date.now();
        raf.current = requestAnimationFrame(tick);
    };

    const cancelHold = () => {
        if (!holding) return;
        cancelAnimationFrame(raf.current);
        holdStart.current = null;
        setHolding(false);
        if (progress > 0 && progress < 100) setCancelled(true);
        setProgress(0);
        setTimeout(() => setCancelled(false), 1200);
    };

    useEffect(() => () => {
        cancelAnimationFrame(raf.current);
        clearTimeout(timerRef.current);
    }, []);

    const RADIUS = 54;
    const CIRC = 2 * Math.PI * RADIUS;
    const dash = (progress / 100) * CIRC;

    return (
        <div className="flex flex-col items-center gap-3 select-none">
            {/* Label */}
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-red-600">
                <Zap size={15} className="animate-pulse" />
                Quick Alert — Hold to Activate
                <Zap size={15} className="animate-pulse" />
            </div>

            {/* Button */}
            <div className="relative flex items-center justify-center"
                onMouseDown={startHold} onMouseUp={cancelHold} onMouseLeave={cancelHold}
                onTouchStart={e => { e.preventDefault(); startHold(); }}
                onTouchEnd={cancelHold}
                style={{ touchAction: 'none', cursor: disabled ? 'not-allowed' : 'pointer' }}
            >
                {/* Pulse rings when holding */}
                <AnimatePresence>
                    {holding && [0, 1, 2].map(i => (
                        <motion.div key={i}
                            initial={{ opacity: 0.6, scale: 1 }}
                            animate={{ opacity: 0, scale: 2.2 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
                            className="absolute w-32 h-32 rounded-full bg-red-500"
                            style={{ pointerEvents: 'none' }}
                        />
                    ))}
                </AnimatePresence>

                {/* SVG Ring progress */}
                <svg width="140" height="140" className="absolute" style={{ transform: 'rotate(-90deg)' }}>
                    {/* Track */}
                    <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="#fee2e2" strokeWidth="8" />
                    {/* Progress */}
                    <circle cx="70" cy="70" r={RADIUS} fill="none"
                        stroke={fired ? '#16a34a' : '#dc2626'}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${CIRC - dash}`}
                        style={{ transition: holding ? 'none' : 'stroke-dasharray 0.2s ease' }}
                    />
                </svg>

                {/* Inner button */}
                <motion.div
                    animate={fired ? { scale: [1, 1.15, 1] } : holding ? { scale: 0.94 } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-2xl border-4
                        ${fired
                            ? 'bg-green-500 border-green-400 shadow-green-300'
                            : holding
                                ? 'bg-red-700 border-red-500 shadow-red-400'
                                : 'bg-red-600 border-red-400 shadow-red-300'
                        }`}
                >
                    {fired ? (
                        <>
                            <CheckCircle size={30} className="text-white" />
                            <span className="text-white text-[10px] font-black mt-1 uppercase tracking-wide">Sent!</span>
                        </>
                    ) : (
                        <>
                            <Siren size={30} className={`text-white ${holding ? 'animate-bounce' : ''}`} />
                            <span className="text-white text-[10px] font-black mt-1 uppercase tracking-widest">
                                {holding ? `${Math.round(progress)}%` : 'HOLD'}
                            </span>
                        </>
                    )}
                </motion.div>
            </div>

            {/* Status text */}
            <div className="h-5 text-center">
                {cancelled && <p className="text-xs text-slate-500 font-semibold animate-fade">Released — hold longer to send</p>}
                {holding && !fired && <p className="text-xs text-red-600 font-black animate-pulse">Keep holding… {((HOLD_DURATION - ((Date.now() - (holdStart.current || Date.now())))) / 1000).toFixed(0)}s</p>}
                {fired && <p className="text-xs text-green-600 font-black">🚨 Emergency alert dispatched!</p>}
                {!holding && !fired && !cancelled && (
                    <p className="text-[11px] text-slate-400">Hold 3 seconds to trigger instantly</p>
                )}
            </div>
        </div>
    );
};

const EmergencySOS = () => {
    const [sosActive, setSosActive] = useState(false);
    const [status, setStatus] = useState('Standby');
    const [locationStatus, setLocationStatus] = useState(''); // live step feedback
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [location, setLocation] = useState(null);
    const [currentSosId, setCurrentSosId] = useState(null);
    const [rescueTeam, setRescueTeam] = useState(null);
    const [error, setError] = useState('');
    const [chatMessages, setChatMessages] = useState([
        { id: 1, sender: 'System', text: 'Location tracking is ready. Press SOS for help.', self: false }
    ]);
    const [messageInput, setMessageInput] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [callerName, setCallerName] = useState('');
    const pollingInterval = useRef(null);
    const chatPollingInterval = useRef(null);
    const watchId = useRef(null);
    const locationTracker = useRef(null);

    const [sosHistory, setSosHistory] = useState([]);
    const [totalSOS, setTotalSOS] = useState(0);

    // Start automatic location tracking
    const startLocationTracking = (token) => {
        try {
            locationTracker.current = locationService.startAutoUpdate(token, 30000); // Update every 30 seconds
            console.log('Automatic location tracking started');
        } catch (error) {
            console.error('Failed to start location tracking:', error);
        }
    };

    useEffect(() => {
        fetchSOSCategories();
        fetchSOSHistory();

        // Start automatic location tracking for logged-in users
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (userInfo.token) {
            startLocationTracking(userInfo.token);
        }

        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
            if (chatPollingInterval.current) clearInterval(chatPollingInterval.current);
            if (locationTracker.current) {
                locationTracker.current.stop();
            }
        };
    }, []);

    const fetchSOSHistory = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) {
                setSosHistory([]);
                return;
            }
            const response = await axios.get('/api/sos/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSosHistory(response.data);
            setTotalSOS(response.data.length);

            // Check if there is an active SOS in the history to resume tracking
            const active = response.data.find(s => ['Active', 'Responding'].includes(s.status) && !s.isResolved);
            if (active) {
                setCurrentSosId(active._id);
                setSosActive(true);
                setStatus(active.status === 'Responding' ? 'Rescue Team Responding' : 'Alert Sent! Help is on the way.');
                pollSOSStatus(active._id);
            }
        } catch (error) {
            console.error('Error fetching SOS history:', error);
        }
    };

    const fetchSOSCategories = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/complaints/categories', {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            const filtered = response.data.filter(cat => cat.type === 'SOS' || cat.type === 'Both');
            setCategories(filtered);
            if (filtered.length > 0) setSelectedCategory(filtered[0].name);
        } catch (error) {
            console.error('Error fetching SOS categories:', error);
        }
    };

    const fetchMessages = async (id) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) return;
            const response = await axios.get(`/api/chat/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const messages = response.data.map(m => ({
                id: m._id,
                sender: m.sender.name,
                text: m.text,
                self: m.sender._id === userInfo._id || m.sender === userInfo._id
            }));
            setChatMessages(messages);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const pollSOSStatus = (id) => {
        if (pollingInterval.current) clearInterval(pollingInterval.current);
        if (chatPollingInterval.current) clearInterval(chatPollingInterval.current);

        fetchMessages(id); // Catch up on messages primarily

        pollingInterval.current = setInterval(async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;
                const response = await axios.get(`/api/sos/${id}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });

                const data = response.data;
                if (data.assignedRescueTeam) {
                    setRescueTeam(data.assignedRescueTeam);
                    if (data.status === 'Arrived') {
                        setStatus('📍 Rescue Team has Arrived at your spot!');
                    } else if (data.status === 'Responding') {
                        setStatus(`🚑 Team Responding: ${data.assignedRescueTeam.name}`);
                    } else {
                        setStatus(`Team Status: ${data.status}`);
                    }
                }

                if (data.status === 'Resolved') {
                    setSosActive(false);
                    setStatus('✅ Emergency Resolved');
                    setCurrentSosId(null);
                    setRescueTeam(null);
                    clearInterval(pollingInterval.current);
                    clearInterval(chatPollingInterval.current);
                    fetchSOSHistory(); // Refresh history to show resolved
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        }, 5000);

        // Start chat polling
        chatPollingInterval.current = setInterval(() => fetchMessages(id), 3000);
    };

    useEffect(() => {
        if (sosActive && currentSosId) {
            console.log('Starting live location tracking for SOS:', currentSosId);

            if (navigator.geolocation) {
                let lastUpdateTime = 0;
                const UPDATE_INTERVAL = 10000; // 10 seconds

                watchId.current = navigator.geolocation.watchPosition(
                    async (position) => {
                        const now = Date.now();
                        if (now - lastUpdateTime > UPDATE_INTERVAL) {
                            try {
                                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                                const token = userInfo.token;
                                await axios.put(`/api/sos/${currentSosId}/location`, {
                                    coordinates: [position.coords.longitude, position.coords.latitude]
                                }, {
                                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                                });
                                lastUpdateTime = now;
                            } catch (err) {
                                console.error('Failed to update SOS location:', err);
                            }
                        }
                    },
                    (err) => console.error('WatchPosition error:', err),
                    { enableHighAccuracy: true, maximumAge: 0 }
                );
            }
        }

        return () => {
            if (watchId.current) {
                navigator.geolocation.clearWatch(watchId.current);
                watchId.current = null;
            }
        };
    }, [sosActive, currentSosId]);

    // ── Reverse-geocode coordinates → human address ────────────────────────────
    const reverseGeocode = async (lat, lng) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await res.json();
            return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        } catch {
            return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        }
    };

    // ── Main SOS trigger ──────────────────────────────────────────────────────
    const triggerSOS = async () => {
        if (sosActive) return; // already live

        // Auto-pick first category if nothing selected yet
        const category = selectedCategory
            || (categories.length > 0 ? categories[0].name : 'Emergency');

        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser. Please call 112 directly.');
            return;
        }

        setError('');
        setLocationStatus('📡 Capturing your live GPS location…');
        setStatus('Capturing live location...');

        try {
            const position = await locationService.getCurrentPosition();
            const { latitude, longitude, accuracy } = position;
            setLocation({ lat: latitude, lng: longitude });
            setLocationStatus(`✅ GPS locked · ±${Math.round(accuracy)}m · Resolving address…`);

            // Reverse-geocode to get a real street address
            const address = await reverseGeocode(latitude, longitude);
            setLocationStatus(`📍 ${address}`);

            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;

                setLocationStatus('🚨 Sending emergency alert…');

                const payload = new FormData();
                payload.append('emergencyType', category);
                payload.append(
                    'description',
                    `🚨 EMERGENCY SOS — ${category}. Auto-triggered by citizen app. ` +
                    `Location: ${address}. Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}. ` +
                    `GPS accuracy: ±${Math.round(accuracy)}m.`
                );
                payload.append('latitude', latitude);
                payload.append('longitude', longitude);
                payload.append('address', address);
                if (phoneNumber) payload.append('phoneNumber', phoneNumber);
                if (callerName) payload.append('callerName', callerName);

                const response = await axios.post('/api/sos', payload, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });

                const newSos = response.data;
                setCurrentSosId(newSos._id);
                setSosActive(true);
                setSelectedCategory(category); // sync UI chip selection

                if (newSos.fallbackMessage) {
                    setError(newSos.fallbackMessage);
                    setStatus('Alert Sent (No immediate team)');
                    setLocationStatus(`✅ Alert sent · ID #${newSos._id.slice(-6).toUpperCase()}`);
                } else {
                    setStatus('Alert Sent! Help is on the way.');
                    setLocationStatus(`✅ Alert sent · Rescue team notified · ID #${newSos._id.slice(-6).toUpperCase()}`);
                }
                pollSOSStatus(newSos._id);
                fetchSOSHistory();

            } catch (err) {
                console.error('SOS send error:', err);
                setError(
                    err.response?.data?.message ||
                    'Failed to send SOS alert. Please call 112 immediately.'
                );
                setStatus('Failed to send');
                setLocationStatus('');
            }
        } catch (err) {
            console.error('Location error:', err);
            const msgs = {
                1: 'Location permission denied. Please enable GPS in your browser settings and try again.',
                2: 'GPS signal unavailable. Move to an open area and retry.',
                3: 'GPS timed out. Retrying…'
            };
            setError(msgs[err.code] || err.message || 'Location error. Please call 112 directly.');
            setStatus('Location Error');
            setLocationStatus('');
        }
    };

    const handleSendMessage = async () => {
        if (!messageInput.trim() || !currentSosId) return;

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            await axios.post('/api/chat', {
                sosId: currentSosId,
                text: messageInput
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessageInput('');
            fetchMessages(currentSosId);
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-6">

            {/* ── QUICK ALERT BANNER ── */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-rose-600 to-red-800 shadow-2xl shadow-red-300 p-6 md:p-8"
            >
                {/* Background decoration */}
                <div className="absolute -right-12 -top-12 w-60 h-60 bg-white/5 rounded-full" />
                <div className="absolute -left-8 -bottom-8 w-40 h-40 bg-black/10 rounded-full" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    {/* Left: text */}
                    <div className="text-center md:text-left flex-1">
                        <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-3 py-1 mb-3">
                            <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                            <span className="text-white text-xs font-black uppercase tracking-widest">Women Safety SOS</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black text-white leading-tight mb-2">
                            Emergency Alert
                        </h1>
                        <p className="text-red-100 text-sm leading-relaxed max-w-xs">
                            In danger? Hold the button for 3 seconds to instantly alert rescue services with your live GPS location.
                        </p>

                        {/* Live location/status feedback */}
                        <AnimatePresence>
                            {locationStatus && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="mt-3 flex items-start gap-2 bg-black/20 rounded-xl px-3 py-2.5 max-w-sm"
                                >
                                    <span className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0 mt-1 animate-pulse" />
                                    <p className="text-white text-xs leading-relaxed font-medium">{locationStatus}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-5">
                            <a href="tel:112"
                                className="flex items-center gap-2 px-4 py-2.5 bg-white text-red-700 rounded-2xl font-black text-sm shadow-lg hover:scale-105 transition-transform">
                                <Phone size={15} /> Police 112
                            </a>
                            <a href="tel:1091"
                                className="flex items-center gap-2 px-4 py-2.5 bg-white/20 border border-white/40 text-white rounded-2xl font-bold text-sm hover:bg-white/30 transition-colors">
                                <Phone size={15} /> Women 1091
                            </a>
                            <a href="tel:108"
                                className="flex items-center gap-2 px-4 py-2.5 bg-white/20 border border-white/40 text-white rounded-2xl font-bold text-sm hover:bg-white/30 transition-colors">
                                <Phone size={15} /> Ambulance 108
                            </a>
                        </div>
                    </div>

                    {/* Right: SOS Button */}
                    <div className="flex-shrink-0">
                        {/* Instant SOS Button */}
                        <div className="bg-white/10 rounded-3xl p-4 backdrop-blur-sm border border-white/20">
                            <InstantSOSButton onFire={triggerSOS} disabled={sosActive} />
                        </div>
                    </div>
                </div>

                {/* Active SOS strip */}
                <AnimatePresence>
                    {sosActive && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            className="relative z-10 mt-4 pt-4 border-t border-white/20 flex items-center justify-between gap-3 flex-wrap"
                        >
                            <div className="flex items-center gap-2">
                                <span className="flex h-3 w-3">
                                    <span className="animate-ping absolute h-3 w-3 rounded-full bg-white opacity-60" />
                                    <span className="relative h-3 w-3 rounded-full bg-white" />
                                </span>
                                <span className="text-white font-black text-sm uppercase tracking-widest">🚨 SOS ACTIVE — Rescue Team Alerted</span>
                            </div>
                            <span className="text-red-100 text-xs">{status}</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* ── Stats Header ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Alerts Sent</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-2">{totalSOS}</h3>
                    </div>
                    <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                        <ShieldAlert size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Active Status</p>
                        <h3 className={`text-xl font-bold mt-2 ${sosActive ? 'text-red-600 animate-pulse' : 'text-green-600'}`}>
                            {sosActive ? 'Live Emergency' : 'Safe'}
                        </h3>
                    </div>
                    <div className={`p-3 rounded-xl ${sosActive ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                        <Activity size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
                {/* SOS Action Section */}
                <div className="space-y-8 text-center lg:text-left">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center lg:justify-start gap-3">
                            <ShieldAlert className="text-red-600" size={32} />
                            Women Safety SOS
                        </h1>
                        <p className="text-slate-500 mt-2">Immediate assistance for emergencies.</p>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex items-center gap-2 text-sm font-medium animate-bounce">
                            <AlertTriangle size={18} />
                            {error}
                        </div>
                    )}

                    {!sosActive ? (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-slate-700">Select Emergency Type</label>
                                <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                                    {(categories.length > 0 ? categories : [{ name: 'Medical' }, { name: 'Crime' }, { name: 'Other' }]).map(cat => (
                                        <button
                                            key={cat.name || cat}
                                            onClick={() => setSelectedCategory(cat.name || cat)}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${selectedCategory === (cat.name || cat)
                                                ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-500/30'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-red-200'
                                                }`}
                                        >
                                            {cat.name || cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-slate-700">Phone Number (Optional)</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone size={18} className="text-slate-400 group-focus-within:text-red-500 transition-colors" />
                                        </div>
                                        <input
                                            type="tel"
                                            placeholder="Contact number"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User size={18} className="text-slate-400 group-focus-within:text-red-500 transition-colors" />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Your name (Optional)"
                                            value={callerName}
                                            onChange={(e) => setCallerName(e.target.value)}
                                            className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                                <p className="text-[10px] text-slate-400 italic">This helps rescue teams reach and identify you faster.</p>
                            </div>

                            <div className="flex flex-col items-center justify-center py-4">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={triggerSOS}
                                    className="relative w-48 h-48 rounded-full border-8 bg-white border-red-100 hover:border-red-200 cursor-pointer shadow-2xl flex items-center justify-center transition-all duration-500"
                                >
                                    <div className="text-center z-10">
                                        <p className="text-4xl font-bold text-red-600">SOS</p>
                                        <p className="text-sm font-medium mt-1 text-slate-400">PRESS</p>
                                    </div>
                                </motion.button>
                                <p className="mt-6 font-semibold text-lg text-slate-400">
                                    {status}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="p-6 bg-red-600 rounded-3xl text-white shadow-xl shadow-red-200 animate-pulse">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        <ShieldAlert size={32} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">SOS ACTIVE</h3>
                                        <p className="text-red-100 text-sm">{selectedCategory} Emergency Reported</p>
                                    </div>
                                </div>
                                <p className="text-sm bg-black/10 p-3 rounded-xl"> Help is on the way. Please stay where you are and keep your phone active.</p>
                            </div>

                            {rescueTeam && (
                                <div className="p-6 bg-white rounded-3xl border border-indigo-100 shadow-sm space-y-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                                            <Navigation size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">Rescue Unit Dispatched</h4>
                                            <p className="text-indigo-600 text-sm font-semibold">{rescueTeam.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between py-2 border-t border-slate-50">
                                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Contact</span>
                                        <span className="text-sm font-bold text-slate-700">{rescueTeam.phone || 'Emergency Line'}</span>
                                    </div>
                                    <button className="w-full py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2">
                                        <Phone size={16} /> Contact Rescue Team
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* SOS History List */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700 flex justify-between items-center">
                            <span>Past Alerts</span>
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                            {sosHistory.length === 0 ? (
                                <p className="p-4 text-center text-slate-400 text-sm">No alert history found</p>
                            ) : (
                                sosHistory.map(item => (
                                    <div key={item._id}
                                        onClick={() => {
                                            // Optional: View past alert details if needed
                                            if (item.status !== 'Resolved') {
                                                setCurrentSosId(item._id);
                                                setSosActive(true);
                                                pollSOSStatus(item._id);
                                            }
                                        }}
                                        className={`p-4 border-b border-slate-100 hover:bg-slate-50 cursor-pointer flex justify-between items-center ${currentSosId === item._id ? 'bg-red-50' : ''
                                            }`}
                                    >
                                        <div>
                                            <p className="font-bold text-slate-800 text-sm">{item.emergencyType}</p>
                                            <p className="text-xs text-slate-500">
                                                {new Date(item.createdAt).toLocaleDateString()} • {new Date(item.createdAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${item.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                            item.status === 'Responding' ? 'bg-blue-100 text-blue-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 bg-slate-50 rounded-xl flex items-center gap-3 border border-slate-200 hover:border-slate-300 transition-all">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                                <Phone size={20} />
                            </div>
                            <div className="text-left text-xs font-bold text-slate-900">Police 112</div>
                        </button>
                        <button className="p-4 bg-slate-50 rounded-xl flex items-center gap-3 border border-slate-200 hover:border-slate-300 transition-all">
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-full">
                                <Phone size={20} />
                            </div>
                            <div className="text-left text-xs font-bold text-slate-900">Women 1091</div>
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[650px]">
                    <div className="h-2/5 bg-slate-100 relative group">
                        <div className="absolute inset-0 bg-slate-200 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                            <MapPin className={`mb-3 ${sosActive ? 'text-red-600 animate-bounce' : ''}`} size={40} />
                            {rescueTeam && rescueTeam.location ? (
                                <div className="space-y-1">
                                    <p className="text-slate-900 font-black text-lg">TRACKING AMBULANCE</p>
                                    <div className="flex items-center gap-2 justify-center text-indigo-600 font-bold">
                                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                                        <span>LIVE LOCATION ACTIVE</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-2">
                                        Rescue Team Coordinates: {rescueTeam.location.coordinates[1].toFixed(4)}, {rescueTeam.location.coordinates[0].toFixed(4)}
                                    </p>
                                </div>
                            ) : location ? (
                                <div>
                                    <p className="text-slate-700 font-bold">Your Live GPS Active</p>
                                    <p className="text-xs text-slate-400">{location.lat.toFixed(6)}, {location.lng.toFixed(6)}</p>
                                </div>
                            ) : (
                                <span className="font-bold text-sm tracking-widest uppercase opacity-50">Live GPS Tracker Disconnected</span>
                            )}
                        </div>
                    </div>

                    <div className="h-3/5 flex flex-col p-4 bg-slate-50/50">
                        <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide p-2">
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex gap-3 ${msg.self ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black ${msg.self ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-400'
                                        }`}>
                                        {msg.sender[0]}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-xs max-w-[85%] shadow-sm ${msg.self
                                        ? 'bg-indigo-600 text-white rounded-tr-none'
                                        : 'bg-white text-slate-600 border border-slate-100 rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                            <input
                                type="text"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Message rescue team..."
                                className="flex-1 p-3 focus:outline-none text-sm placeholder:text-slate-300"
                            />
                            <button
                                onClick={handleSendMessage}
                                className="p-3 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmergencySOS;

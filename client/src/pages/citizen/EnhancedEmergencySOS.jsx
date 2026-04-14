// ENHANCED SOS COMPONENT - Improved Location Capture
// ================================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Phone, MapPin, Send, ShieldAlert, AlertTriangle, X, Navigation, Activity, Siren, Zap, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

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

    useEffect(() => {
        return () => {
            if (raf.current) cancelAnimationFrame(raf.current);
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    return (
        <div className="relative">
            {/* Progress Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-white/20"
                />
                <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                    className="text-red-500 transition-all duration-100"
                    strokeLinecap="round"
                />
            </svg>

            {/* Button */}
            <motion.button
                whileTap={{ scale: holding ? 0.95 : 1 }}
                className={`relative w-32 h-32 rounded-full border-4 transition-all duration-200 flex items-center justify-center ${fired
                        ? 'bg-green-500 border-green-600 text-white'
                        : holding
                            ? 'bg-red-500 border-red-600 text-white animate-pulse'
                            : disabled
                                ? 'bg-gray-400 border-gray-500 text-gray-300 cursor-not-allowed'
                                : 'bg-white border-red-200 text-red-500 hover:border-red-300 hover:bg-red-50 cursor-pointer shadow-lg'
                    }`}
                onMouseDown={startHold}
                onMouseUp={cancelHold}
                onMouseLeave={cancelHold}
                onTouchStart={startHold}
                onTouchEnd={cancelHold}
                disabled={disabled}
            >
                <div className="text-center">
                    {fired ? (
                        <CheckCircle size={32} className="animate-bounce" />
                    ) : holding ? (
                        <Siren size={32} className="animate-spin" />
                    ) : (
                        <ShieldAlert size={32} />
                    )}
                    <div className="text-xs font-bold mt-1">
                        {fired ? 'SENT!' : holding ? 'HOLD...' : 'HOLD'}
                    </div>
                </div>
            </motion.button>

            {/* Cancelled indicator */}
            <AnimatePresence>
                {cancelled && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-orange-500 font-medium"
                    >
                        Cancelled
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const EnhancedEmergencySOS = () => {
    const [sosActive, setSosActive] = useState(false);
    const [currentSosId, setCurrentSosId] = useState(null);
    const [location, setLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState('📍 Location will be captured automatically');
    const [status, setStatus] = useState('Ready to send emergency alert');
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [rescueTeam, setRescueTeam] = useState(null);
    const [locationPermission, setLocationPermission] = useState('prompt');
    const [isGettingLocation, setIsGettingLocation] = useState(false);

    const pollingInterval = useRef(null);
    const chatPollingInterval = useRef(null);

    // Check location permission on mount
    useEffect(() => {
        checkLocationPermission();
        fetchCategories();
    }, []);

    const checkLocationPermission = async () => {
        if (!navigator.geolocation) {
            setLocationPermission('unsupported');
            setError('Geolocation is not supported by your browser. Please call 112 directly.');
            return;
        }

        if ('permissions' in navigator) {
            try {
                const permission = await navigator.permissions.query({ name: 'geolocation' });
                setLocationPermission(permission.state);

                permission.addEventListener('change', (e) => {
                    setLocationPermission(e.target.state);
                });
            } catch (err) {
                console.log('Permission API not available');
                setLocationPermission('unknown');
            }
        }
    };

    const requestLocationPermission = async () => {
        try {
            setIsGettingLocation(true);
            const permission = await navigator.permissions.request({ name: 'geolocation' });
            setLocationPermission(permission.state);
            setIsGettingLocation(false);
        } catch (err) {
            console.log('Permission request failed, trying direct access');
            setIsGettingLocation(false);
            // Fallback to direct getCurrentPosition
        }
    };

    // ── Enhanced Location Capture with Multiple Options ────────────────────────────
    const captureLocationWithHighAccuracy = async () => {
        return new Promise((resolve, reject) => {
            const options = {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } = position.coords;
                    resolve({
                        latitude,
                        longitude,
                        accuracy,
                        altitude,
                        altitudeAccuracy,
                        heading,
                        speed,
                        timestamp: position.timestamp
                    });
                },
                (error) => {
                    reject(error);
                },
                options
            );
        });
    };

    const captureLocationWithFallback = async () => {
        try {
            // Try high accuracy first
            const position = await captureLocationWithHighAccuracy();
            return position;
        } catch (error) {
            console.log('High accuracy failed, trying low accuracy:', error);

            // Fallback to low accuracy
            return new Promise((resolve, reject) => {
                const options = {
                    enableHighAccuracy: false,
                    timeout: 10000,
                    maximumAge: 60000 // Allow 1 minute old location
                };

                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude, accuracy } = position.coords;
                        resolve({
                            latitude,
                            longitude,
                            accuracy,
                            timestamp: position.timestamp,
                            fallback: true
                        });
                    },
                    reject,
                    options
                );
            });
        }
    };

    // ── Enhanced Reverse Geocode ─────────────────────────────────────────────
    const reverseGeocode = async (lat, lng) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await res.json();

            // Build detailed address
            const address = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
            const details = {
                address,
                city: data.address?.city || data.address?.town || data.address?.village || 'Unknown',
                state: data.address?.state || 'Unknown',
                country: data.address?.country || 'Unknown',
                postcode: data.address?.postcode || 'Unknown',
                road: data.address?.road || 'Unknown'
            };

            return { address, details };
        } catch (error) {
            console.error('Reverse geocoding failed:', error);
            return {
                address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
                details: {
                    city: 'Unknown',
                    state: 'Unknown',
                    country: 'Unknown',
                    postcode: 'Unknown',
                    road: 'Unknown'
                }
            };
        }
    };

    // ── Enhanced SOS Trigger ─────────────────────────────────────────────────────
    const triggerSOS = async () => {
        if (sosActive) return; // already live

        // Auto-pick first category if nothing selected yet
        const category = selectedCategory
            || (categories.length > 0 ? categories[0].name : 'Emergency');

        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser. Please call 112 directly.');
            return;
        }

        // Check permission first
        if (locationPermission === 'denied') {
            setError('Location permission denied. Please enable location access in your browser settings and try again.');
            return;
        }

        setError('');
        setLocationStatus('📡 Capturing your live GPS location...');
        setStatus('Capturing live location...');
        setIsGettingLocation(true);

        try {
            // Capture location with fallback
            const position = await captureLocationWithFallback();
            const { latitude, longitude, accuracy, timestamp, fallback } = position;

            setLocation({ lat: latitude, lng: longitude });

            const accuracyText = fallback ? '±' + Math.round(accuracy) + 'm (approx.)' : '±' + Math.round(accuracy) + 'm';
            setLocationStatus(`✅ GPS locked · ${accuracyText} · Resolving address...`);
            setStatus('Getting address details...');

            // Reverse-geocode to get a real street address
            const { address, details } = await reverseGeocode(latitude, longitude);
            setLocationStatus(`📍 ${address}`);
            setStatus('Sending emergency alert...');

            // Prepare enhanced SOS data
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const payload = new FormData();
            payload.append('emergencyType', category);
            payload.append(
                'description',
                `🚨 EMERGENCY SOS — ${category}. Auto-triggered by citizen app. ` +
                `Location: ${address}. Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}. ` +
                `GPS accuracy: ${accuracyText}. ` +
                `City: ${details.city}, ${details.state}. ` +
                `Timestamp: ${new Date(timestamp).toLocaleString()}. ` +
                (fallback ? 'Location: Approximate due to GPS limitations.' : 'Location: High accuracy GPS.')
            );
            payload.append('latitude', latitude);
            payload.append('longitude', longitude);
            payload.append('address', address);
            payload.append('city', details.city);
            payload.append('state', details.state);
            payload.append('country', details.country);
            payload.append('postcode', details.postcode);
            payload.append('accuracy', accuracy);
            payload.append('timestamp', timestamp);

            setLocationStatus('🚨 Sending emergency alert...');

            const response = await axios.post('/api/sos', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const newSos = response.data;
            setCurrentSosId(newSos._id);
            setSosActive(true);
            setSelectedCategory(category);

            if (newSos.fallbackMessage) {
                setError(newSos.fallbackMessage);
                setStatus('Alert Sent (No immediate team)');
                setLocationStatus(`✅ Alert sent · ID #${newSos._id.slice(-6).toUpperCase()}`);
            } else {
                setStatus('Alert Sent! Help is on the way.');
                setLocationStatus(`✅ Alert sent · Rescue team notified · ID #${newSos._id.slice(-6).toUpperCase()}`);
            }
            setIsGettingLocation(false);

            // Start polling for updates
            pollSOSStatus(newSos._id);
            fetchSOSHistory();

        } catch (err) {
            console.error('SOS send error:', err);
            setIsGettingLocation(false);

            let errorMessage = 'Failed to send SOS alert. Please call 112 immediately.';

            if (err.code === 1) { // PERMISSION_DENIED
                errorMessage = 'Location permission denied. Please enable location access and try again.';
            } else if (err.code === 2) { // POSITION_UNAVAILABLE
                errorMessage = 'Location unavailable. Please check your GPS signal and try again.';
            } else if (err.code === 3) { // TIMEOUT
                errorMessage = 'Location request timed out. Please try again.';
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            }

            setError(errorMessage);
            setStatus('Failed to send');
            setLocationStatus('❌ Location capture failed');
        }
    };

    const fetchCategories = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/complaints/categories', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const filtered = response.data.filter(cat => cat.type === 'SOS' || cat.type === 'Both');
            setCategories(filtered);
            if (filtered.length > 0) setSelectedCategory(filtered[0].name);
        } catch (error) {
            console.error('Error fetching SOS categories:', error);
        }
    };

    const fetchSOSHistory = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/sos/my', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update UI if needed
        } catch (error) {
            console.error('Error fetching SOS history:', error);
        }
    };

    const pollSOSStatus = (id) => {
        if (pollingInterval.current) clearInterval(pollingInterval.current);

        pollingInterval.current = setInterval(async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;
                const response = await axios.get(`/api/sos/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const data = response.data;
                if (data.assignedRescueTeam) {
                    setRescueTeam(data.assignedRescueTeam);
                }

                if (data.status === 'Resolved') {
                    clearInterval(pollingInterval.current);
                    setStatus('Emergency resolved. Stay safe!');
                    setLocationStatus('✅ Emergency resolved successfully');
                }
            } catch (error) {
                console.error('Error polling SOS status:', error);
            }
        }, 5000); // Poll every 5 seconds
    };

    useEffect(() => {
        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
            if (chatPollingInterval.current) clearInterval(chatPollingInterval.current);
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black text-red-600 mb-2">Emergency SOS</h1>
                    <p className="text-slate-600">Press and hold the SOS button to send emergency alert with your location</p>
                </div>

                {/* Location Permission Alert */}
                {locationPermission === 'denied' && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="text-red-500 flex-shrink-0" size={20} />
                            <div>
                                <h3 className="font-bold text-red-800">Location Access Required</h3>
                                <p className="text-red-700 text-sm">Please enable location access to send SOS alerts with your location.</p>
                                <button
                                    onClick={requestLocationPermission}
                                    disabled={isGettingLocation}
                                    className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isGettingLocation ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            Requesting...
                                        </>
                                    ) : (
                                        <>
                                            <MapPin size={16} />
                                            Enable Location
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main SOS Interface */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

                        {/* Left: Quick Alert Button */}
                        <div className="flex flex-col items-center justify-center">
                            <QuickAlertButton onFire={triggerSOS} disabled={sosActive || isGettingLocation} />

                            {/* Location Status */}
                            <div className="mt-6 text-center">
                                <div className={`text-sm font-medium ${locationStatus.includes('✅') ? 'text-green-600' :
                                        locationStatus.includes('📡') || locationStatus.includes('🚨') ? 'text-orange-600' :
                                            locationStatus.includes('❌') ? 'text-red-600' :
                                                'text-slate-600'
                                    }`}>
                                    {locationStatus}
                                </div>
                            </div>

                            {/* Status */}
                            <div className="mt-4 text-center">
                                <div className={`text-lg font-bold ${status.includes('Sent') ? 'text-green-600' :
                                        status.includes('Capturing') || status.includes('Sending') ? 'text-orange-600' :
                                            status.includes('Failed') ? 'text-red-600' :
                                                'text-slate-600'
                                    }`}>
                                    {status}
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                                    <p className="text-red-700 text-sm font-medium">{error}</p>
                                </div>
                            )}
                        </div>

                        {/* Right: Location Details */}
                        <div className="space-y-6">
                            <div className="bg-slate-50 rounded-xl p-6">
                                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <MapPin size={18} className="text-slate-600" />
                                    Location Details
                                </h3>

                                {location ? (
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Coordinates:</span>
                                            <span className="font-mono text-slate-900">
                                                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">GPS Status:</span>
                                            <span className="font-medium text-green-600">Active</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Permission:</span>
                                            <span className={`font-medium ${locationPermission === 'granted' ? 'text-green-600' :
                                                    locationPermission === 'denied' ? 'text-red-600' :
                                                        'text-orange-600'
                                                }`}>
                                                {locationPermission === 'granted' ? 'Granted' :
                                                    locationPermission === 'denied' ? 'Denied' :
                                                        locationPermission === 'prompt' ? 'Prompt' : 'Unknown'}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center text-slate-500 text-sm">
                                        Location will be captured when SOS is triggered
                                    </div>
                                )}
                            </div>

                            {/* Emergency Type */}
                            {categories.length > 0 && (
                                <div className="bg-slate-50 rounded-xl p-6">
                                    <h3 className="font-bold text-slate-900 mb-4">Emergency Type</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {categories.map((cat) => (
                                            <button
                                                key={cat._id}
                                                onClick={() => setSelectedCategory(cat.name)}
                                                className={`p-3 rounded-lg text-sm font-medium transition-colors ${selectedCategory === cat.name
                                                        ? 'bg-red-100 text-red-700 border border-red-200'
                                                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Rescue Team Info */}
                            {rescueTeam && (
                                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                                    <h3 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                                        <CheckCircle size={18} />
                                        Rescue Team Assigned
                                    </h3>
                                    <div className="text-green-700">
                                        <p className="font-medium">{rescueTeam.name}</p>
                                        <p className="text-sm">{rescueTeam.phone}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Instructions */}
                <div className="mt-8 text-center text-slate-600 text-sm">
                    <p className="font-medium mb-2">How to use Emergency SOS:</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                        <div className="bg-white/50 rounded-lg p-4">
                            <div className="font-bold text-red-600 mb-1">1. Hold Button</div>
                            <p>Press and hold the SOS button for 3 seconds</p>
                        </div>
                        <div className="bg-white/50 rounded-lg p-4">
                            <div className="font-bold text-red-600 mb-1">2. Location Capture</div>
                            <p>Your GPS location is captured automatically</p>
                        </div>
                        <div className="bg-white/50 rounded-lg p-4">
                            <div className="font-bold text-red-600 mb-1">3. Alert Sent</div>
                            <p>Rescue team is notified with your location</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EnhancedEmergencySOS;

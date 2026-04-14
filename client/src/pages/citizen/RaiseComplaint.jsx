import React, { useState, useEffect, useCallback } from 'react';
import {
    Camera, MapPin, X, AlertCircle, RefreshCw, CheckCircle,
    ChevronRight, ChevronLeft, FileText, Zap, Droplets,
    Trash2, Wrench, TreePine, Shield, MoreHorizontal,
    Upload, Navigation, PenLine, Building2, ArrowRight,
    CheckCheck, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import LocationSearchSelect from '../../components/common/LocationSearchSelect';

// ── Category icon map ──────────────────────────────────────
const CATEGORY_ICONS = {
    Road: { icon: Wrench, gradient: 'from-orange-400 to-amber-500', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    Water: { icon: Droplets, gradient: 'from-blue-400 to-cyan-500', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    Electricity: { icon: Zap, gradient: 'from-yellow-400 to-amber-500', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
    Sanitation: { icon: Trash2, gradient: 'from-green-400 to-emerald-500', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
    Park: { icon: TreePine, gradient: 'from-teal-400 to-green-500', bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-700' },
    Safety: { icon: Shield, gradient: 'from-red-400 to-rose-500', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
    Building: { icon: Building2, gradient: 'from-slate-400 to-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' },
    Other: { icon: MoreHorizontal, gradient: 'from-purple-400 to-violet-500', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
};

const getCategoryMeta = (name = '') => {
    const key = Object.keys(CATEGORY_ICONS).find(k => name.toLowerCase().includes(k.toLowerCase()));
    return CATEGORY_ICONS[key] || CATEGORY_ICONS.Other;
};

// ── Step progress bar ──────────────────────────────────────
const StepBar = ({ current, steps }) => (
    <div className="flex items-center gap-0 mb-8">
        {steps.map((label, i) => {
            const done = i < current;
            const active = i === current;
            return (
                <React.Fragment key={i}>
                    <div className="flex flex-col items-center">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black border-2 transition-all duration-300
                            ${done ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200'
                                : active ? 'bg-white border-indigo-600 text-indigo-600 shadow-lg shadow-indigo-100'
                                    : 'bg-white border-slate-200 text-slate-400'}`}
                        >
                            {done ? <CheckCheck size={15} /> : i + 1}
                        </div>
                        <span className={`text-[10px] font-bold mt-1.5 whitespace-nowrap ${active ? 'text-indigo-700' : done ? 'text-indigo-500' : 'text-slate-400'}`}>
                            {label}
                        </span>
                    </div>
                    {i < steps.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-1 mb-5 rounded-full transition-all duration-500 ${done ? 'bg-indigo-500' : 'bg-slate-200'}`} />
                    )}
                </React.Fragment>
            );
        })}
    </div>
);

// ── City officer status badge ──────────────────────────────
const CityStatusBadge = ({ cityStatus, city }) => {
    if (!cityStatus) return null;
    if (cityStatus.loading) return (
        <div className="mt-3 flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
            <Loader2 size={14} className="animate-spin text-slate-400" />
            <p className="text-xs text-slate-500 font-medium">Checking officer availability…</p>
        </div>
    );
    if (cityStatus.hasOfficers && cityStatus.availableCount > 0) return (
        <div className="mt-3 flex items-center gap-2.5 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <p className="text-sm text-emerald-700 font-semibold">Officers are available in {city}</p>
        </div>
    );
    if (cityStatus.hasOfficers && cityStatus.availableCount === 0) return (
        <div className="mt-3 flex items-start gap-2.5 px-4 py-3 bg-amber-50 border border-amber-300 rounded-xl">
            <AlertCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
                <p className="text-sm font-bold text-amber-800">No officers currently available in this city</p>
                <p className="text-xs text-amber-600 mt-0.5">Your complaint will be queued and assigned when an officer is free.</p>
            </div>
        </div>
    );
    return (
        <div className="mt-3 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
                <p className="text-sm font-bold text-red-700">No officers are currently available in this city</p>
                <p className="text-xs text-red-500 mt-0.5">No officers assigned to {city} yet. Consider a nearby city.</p>
            </div>
        </div>
    );
};

// ══════════════════════════════════════════════════════════
// Main Component
// ══════════════════════════════════════════════════════════
const RaiseComplaint = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(0); // 0=Details, 1=Location, 2=Review
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Location
    const [locationMode, setLocationMode] = useState('gps');
    const [gpsLocation, setGpsLocation] = useState(null);
    const [gpsStatus, setGpsStatus] = useState('idle');
    const [manualAddress, setManualAddress] = useState('');

    // Form
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cities, setCities] = useState([]);
    const [formData, setFormData] = useState({ title: '', category: '', categoryName: '', description: '', city: '' });
    const [isDragging, setIsDragging] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [cityStatus, setCityStatus] = useState(null);

    useEffect(() => {
        fetchCategories();
        fetchCities();
    }, []);

    const fetchCategories = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const res = await axios.get('/api/complaints/categories', { headers: { Authorization: `Bearer ${token}` } });
            setCategories(res.data);
            console.log(res.data);

        } catch { /* fallback shown in UI */ }
    };

    const fetchCities = async () => {
        // No longer fetching predefined cities as we use dynamic search
        setCities([]);
    };

    const checkCityOfficers = async (city) => {
        if (!city) { setCityStatus(null); return; }
        setCityStatus({ loading: true });
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const res = await axios.get(`/api/admin/city-officer-status/${encodeURIComponent(city)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCityStatus({ ...res.data, loading: false });
        } catch { setCityStatus(null); }
    };

    const handleGpsDetection = () => {
        if (!navigator.geolocation) { setGpsStatus('error'); setError('Geolocation not supported.'); return; }
        setGpsStatus('detecting'); setError('');
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => { setGpsLocation({ lat: coords.latitude, lng: coords.longitude }); setGpsStatus('success'); },
            () => { setGpsStatus('error'); setError('Unable to retrieve location. Check permissions.'); },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const processFiles = (files) => {
        const arr = Array.from(files);
        if (images.length + arr.length > 5) { setError('Max 5 images allowed.'); return; }
        const newI = [], newP = [];
        for (const f of arr) {
            if (f.size > 5 * 1024 * 1024) { setError(`${f.name} exceeds 5 MB.`); return; }
            if (!f.type.startsWith('image/')) { setError(`${f.name} is not an image.`); return; }
            newI.push(f); newP.push(URL.createObjectURL(f));
        }
        setImages(p => [...p, ...newI]);
        setImagePreviews(p => [...p, ...newP]);
        setError('');
    };

    const handleImageUpload = (e) => processFiles(e.target.files);
    const removeImage = (i) => {
        URL.revokeObjectURL(imagePreviews[i]);
        setImages(p => p.filter((_, idx) => idx !== i));
        setImagePreviews(p => p.filter((_, idx) => idx !== i));
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault(); setIsDragging(false);
        processFiles(e.dataTransfer.files);
    }, [images]);

    // Step navigation with validation
    const goNext = () => {
        setError('');
        if (step === 0) {
            if (!formData.title.trim()) { setError('Please enter a complaint title.'); return; }
            if (!formData.category) { setError('Please select a category.'); return; }
            if (!formData.city) { setError('Please select a city.'); return; }
            if (!formData.description.trim()) { setError('Please describe the issue.'); return; }
        }
        if (step === 1) {
            if (locationMode === 'gps' && !gpsLocation) { setError('Please detect your GPS location.'); return; }
            if (locationMode === 'manual' && !manualAddress.trim()) { setError('Please enter the address.'); return; }
        }
        setStep(s => s + 1);
    };

    const handleSubmit = async (e) => {
        e?.preventDefault();
        setError(''); setIsSubmitting(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const payload = new FormData();
            payload.append('title', formData.title);
            payload.append('category', formData.category);
            payload.append('description', formData.description);
            payload.append('city', formData.city);
            payload.append('isManual', locationMode === 'manual');
            if (locationMode === 'gps') {
                payload.append('latitude', gpsLocation.lat);
                payload.append('longitude', gpsLocation.lng);
                payload.append('address', `GPS: ${gpsLocation.lat.toFixed(6)}, ${gpsLocation.lng.toFixed(6)}`);
            } else {
                payload.append('address', manualAddress);
            }
            images.forEach(img => payload.append('images', img));

            await axios.post('/api/complaints', payload, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });

            setSuccess(true);
            setTimeout(() => navigate('/citizen/track-complaints'), 2500);
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting complaint. Please try again.');
        } finally { setIsSubmitting(false); }
    };

    const displayCategories = categories.length > 0
        ? categories
            .filter(c => c.type === 'Complaint' || c.type === 'Both')
            .map(c => ({ id: c._id, name: c.name }))
        : [
            { id: 'Road', name: 'Road & Potholes' }, { id: 'Water', name: 'Water Supply' },
            { id: 'Electricity', name: 'Electricity' }, { id: 'Sanitation', name: 'Sanitation' },
            { id: 'Park', name: 'Parks & Trees' }, { id: 'Safety', name: 'Safety & Crime' },
            { id: 'Building', name: 'Buildings' }, { id: 'Other', name: 'Other' },
        ];

    // ── Success Screen ─────────────────────────────────────
    if (success) return (
        <div className="max-w-lg mx-auto mt-16 text-center px-4">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 18 }}>
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-200">
                    <CheckCircle size={48} className="text-white" />
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-3">Complaint Submitted!</h2>
                <p className="text-slate-500 mb-6">Your complaint has been registered successfully. We'll notify you as it progresses.</p>
                <div className="flex gap-3 justify-center">
                    <button onClick={() => navigate('/citizen/track-complaints')}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2">
                        Track Complaint <ArrowRight size={15} />
                    </button>
                    <button onClick={() => { setSuccess(false); setStep(0); setFormData({ title: '', category: '', categoryName: '', description: '', city: '' }); setImages([]); setImagePreviews([]); setGpsLocation(null); setGpsStatus('idle'); setManualAddress(''); }}
                        className="px-6 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                        New Complaint
                    </button>
                </div>
            </motion.div>
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto">

            {/* ── Header ── */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                        <PenLine size={18} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">Raise a Complaint</h1>
                        <p className="text-sm text-slate-500">Report civic issues to the authorities instantly</p>
                    </div>
                </div>
            </motion.div>

            {/* ── Step bar ── */}
            <StepBar current={step} steps={['Details', 'Location', 'Review']} />

            {/* ── Error banner ── */}
            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                        className="mb-5 flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                        <AlertCircle size={17} className="flex-shrink-0" />
                        {error}
                        <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600"><X size={15} /></button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ══════════ STEP 0 — DETAILS ══════════ */}
            <AnimatePresence mode="wait">
                {step === 0 && (
                    <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                        className="space-y-5">

                        {/* Title */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Complaint Title *</label>
                            <input
                                type="text" required
                                placeholder="e.g. Large pothole near Main Street junction"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all text-sm placeholder-slate-400"
                            />
                            <p className="text-xs text-slate-400 mt-2">{formData.title.length}/100 characters</p>
                        </div>

                        {/* Category cards */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Category *</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {displayCategories.map((cat) => {
                                    const meta = getCategoryMeta(cat.name);
                                    const Icon = meta.icon;
                                    const isSelected = formData.category === cat.id;
                                    return (
                                        <button key={cat.id} type="button"
                                            onClick={() => setFormData({ ...formData, category: cat.id, categoryName: cat.name })}
                                            className={`group relative flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all duration-200 text-center
                                                ${isSelected
                                                    ? `${meta.border} ${meta.bg} shadow-md scale-[1.03]`
                                                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:scale-[1.02]'
                                                }`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 ${isSelected ? 'scale-110' : ''}`}>
                                                <Icon size={18} className="text-white" />
                                            </div>
                                            <span className={`text-[11px] font-bold leading-tight ${isSelected ? meta.text : 'text-slate-600'}`}>
                                                {cat.name}
                                            </span>
                                            {isSelected && (
                                                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center">
                                                    <CheckCheck size={9} className="text-white" />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">City *</label>
                            <LocationSearchSelect
                                value={formData.city}
                                onLocationSelect={loc => {
                                    const city = loc ? loc.city : '';
                                    setFormData({ ...formData, city });
                                    checkCityOfficers(city);
                                }}
                                placeholder="Type to search your city…"
                                required
                            />
                            <CityStatusBadge cityStatus={cityStatus} city={formData.city} />
                            {!cityStatus && !formData.city && (
                                <p className="text-xs text-slate-400 mt-2">Search your city to check officer availability</p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Description *</label>
                            <textarea
                                required rows="5"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Describe the issue in detail — when did you notice it, how bad is it, what's the impact on residents?"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all resize-none text-sm placeholder-slate-400"
                            />
                            <p className="text-xs text-slate-400 mt-2">{formData.description.length} characters</p>
                        </div>

                        {/* Photos */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                            <div className="flex items-center justify-between mb-4">
                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Evidence Photos</label>
                                <span className="text-xs font-bold text-slate-400">{images.length}/5</span>
                            </div>

                            {/* Drop zone */}
                            <label
                                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                className={`flex flex-col items-center justify-center gap-2 w-full h-28 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 mb-4
                                    ${isDragging ? 'border-indigo-500 bg-indigo-50 scale-[1.01]' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50'}`}
                            >
                                <Upload size={22} className={isDragging ? 'text-indigo-500' : 'text-slate-400'} />
                                <p className="text-xs font-semibold text-slate-500">Drag & drop images here, or <span className="text-indigo-600 underline">browse</span></p>
                                <p className="text-[10px] text-slate-400">JPG, PNG — max 5 MB each</p>
                                <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} />
                            </label>

                            {/* Preview grid */}
                            {imagePreviews.length > 0 && (
                                <div className="grid grid-cols-5 gap-2">
                                    {imagePreviews.map((src, i) => (
                                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                                            <img src={src} alt="Evidence" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                                            <button type="button" onClick={() => removeImage(i)}
                                                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <X size={16} className="text-white" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <button type="button" onClick={goNext}
                                className="flex items-center gap-2 px-7 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200">
                                Next: Location <ChevronRight size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* ══════════ STEP 1 — LOCATION ══════════ */}
                {step === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                        className="space-y-5">

                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-5">Location Details *</label>

                            {/* Toggle */}
                            <div className="flex bg-slate-100 p-1 rounded-xl mb-6 gap-1">
                                {[
                                    { id: 'gps', label: 'Use GPS', icon: Navigation },
                                    { id: 'manual', label: 'Enter Manually', icon: PenLine },
                                ].map(({ id, label, icon: Icon }) => (
                                    <button key={id} type="button" onClick={() => setLocationMode(id)}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold transition-all duration-200
                                            ${locationMode === id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                        <Icon size={15} /> {label}
                                    </button>
                                ))}
                            </div>

                            {/* GPS */}
                            {locationMode === 'gps' && (
                                <div className="space-y-4">
                                    <button type="button" onClick={handleGpsDetection}
                                        className={`w-full py-5 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 font-bold transition-all duration-200 relative overflow-hidden
                                            ${gpsStatus === 'success'
                                                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                                                : gpsStatus === 'detecting'
                                                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                                                    : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 text-slate-500 hover:text-indigo-700'
                                            }`}
                                    >
                                        {gpsStatus === 'detecting' ? (
                                            <>
                                                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center relative">
                                                    <div className="absolute inset-0 rounded-full bg-indigo-200 animate-ping opacity-60" />
                                                    <Navigation size={22} className="text-indigo-600 relative z-10" />
                                                </div>
                                                <span className="text-sm">Detecting your location…</span>
                                            </>
                                        ) : gpsStatus === 'success' ? (
                                            <>
                                                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                                                    <CheckCircle size={24} className="text-emerald-600" />
                                                </div>
                                                <span className="text-sm font-bold">Location Captured!</span>
                                                <span className="text-xs text-emerald-600">{gpsLocation?.lat.toFixed(5)}, {gpsLocation?.lng.toFixed(5)}</span>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                                                    <MapPin size={22} className="text-slate-500" />
                                                </div>
                                                <span className="text-sm">{gpsStatus === 'error' ? 'Retry GPS Detection' : 'Tap to Detect My Location'}</span>
                                                <span className="text-xs text-slate-400">Uses your device GPS for accuracy</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}

                            {/* Manual */}
                            {locationMode === 'manual' && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-medium">
                                        <AlertCircle size={14} />
                                        Search for the exact spot / building to capture precise location.
                                    </div>
                                    <LocationSearchSelect
                                        value={manualAddress}
                                        onLocationSelect={loc => {
                                            if (loc) {
                                                setManualAddress(loc.displayName);
                                                setGpsLocation({ lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) });
                                            } else {
                                                setManualAddress('');
                                                setGpsLocation(null);
                                            }
                                        }}
                                        placeholder="Full address — Building, Area, Pincode"
                                        required
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 justify-between">
                            <button type="button" onClick={() => { setStep(0); setError(''); }}
                                className="flex items-center gap-2 px-5 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                                <ChevronLeft size={16} /> Back
                            </button>
                            <button type="button" onClick={goNext}
                                className="flex items-center gap-2 px-7 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200">
                                Review & Submit <ChevronRight size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* ══════════ STEP 2 — REVIEW ══════════ */}
                {step === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
                        className="space-y-5">

                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            {/* Banner */}
                            <div className="bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-4">
                                <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-0.5">Review your complaint</p>
                                <h3 className="text-white font-black text-lg">{formData.title || '—'}</h3>
                            </div>

                            <div className="p-6 space-y-4 divide-y divide-slate-50">
                                {[
                                    {
                                        label: 'Category',
                                        value: formData.categoryName || formData.category || '—',
                                        icon: () => {
                                            const meta = getCategoryMeta(formData.categoryName);
                                            const I = meta.icon;
                                            return <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${meta.gradient} flex items-center justify-center`}><I size={14} className="text-white" /></div>;
                                        }
                                    },
                                    { label: 'City', value: formData.city || '—', icon: () => <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center"><Building2 size={14} className="text-indigo-600" /></div> },
                                    { label: 'Location', value: locationMode === 'gps' ? `GPS — ${gpsLocation?.lat.toFixed(5)}, ${gpsLocation?.lng.toFixed(5)}` : manualAddress || '—', icon: () => <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center"><MapPin size={14} className="text-emerald-600" /></div> },
                                ].map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="flex items-center gap-3 py-3 first:pt-0">
                                        <Icon />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                                            <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
                                        </div>
                                    </div>
                                ))}

                                {formData.description && (
                                    <div className="py-3">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</p>
                                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">{formData.description}</p>
                                    </div>
                                )}

                                {imagePreviews.length > 0 && (
                                    <div className="py-3">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">{imagePreviews.length} Photo{imagePreviews.length > 1 ? 's' : ''} Attached</p>
                                        <div className="flex gap-2">
                                            {imagePreviews.map((src, i) => (
                                                <img key={i} src={src} alt="" className="w-14 h-14 rounded-xl object-cover border border-slate-200" />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-5 py-4 flex items-start gap-3">
                            <CheckCircle size={18} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-indigo-700 font-medium">
                                By submitting, you confirm this complaint is accurate. You'll receive updates as the status changes.
                            </p>
                        </div>

                        <div className="flex gap-3 justify-between">
                            <button type="button" onClick={() => { setStep(1); setError(''); }}
                                className="flex items-center gap-2 px-5 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                                <ChevronLeft size={16} /> Back
                            </button>
                            <button type="button" onClick={handleSubmit} disabled={isSubmitting}
                                className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-black text-base text-white shadow-xl transition-all duration-200
                                    ${isSubmitting
                                        ? 'bg-slate-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:shadow-indigo-200 hover:-translate-y-0.5 shadow-indigo-200'
                                    }`}
                            >
                                {isSubmitting ? (
                                    <><Loader2 size={18} className="animate-spin" /> Submitting…</>
                                ) : (
                                    <><CheckCheck size={18} /> Submit Complaint</>
                                )}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RaiseComplaint;

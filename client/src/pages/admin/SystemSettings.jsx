import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Save, Plus, Trash2, Building2, Bell, Phone, Shield,
    User, Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle,
    Edit2, X, RefreshCw, Settings, ChevronRight,
    MapPin, Calendar
} from 'lucide-react';

const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;
const getAdminInfo = () => JSON.parse(localStorage.getItem('userInfo') || '{}');

const InputField = ({ label, type = 'text', value, onChange, placeholder, disabled, icon: Icon }) => (
    <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
        <div className="relative">
            {Icon && <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full ${Icon ? 'pl-9' : 'pl-4'} pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all ${disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
            />
        </div>
    </div>
);

const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-bold transition-all
        ${type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

const SystemSettings = () => {
    const adminInfo = getAdminInfo();

    // ── Admin Profile State ──────────────────────────────────────
    const [profile, setProfile] = useState({
        name: adminInfo.name || '',
        email: adminInfo.email || '',
        phone: adminInfo.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showPasswords, setShowPasswords] = useState({ cur: false, new: false, conf: false });
    const [savingProfile, setSavingProfile] = useState(false);

    // ── Departments State ─────────────────────────────────────────
    const [departments, setDepartments] = useState([]);
    const [deptLoading, setDeptLoading] = useState(true);
    const [showDeptModal, setShowDeptModal] = useState(false);
    const [editingDept, setEditingDept] = useState(null);
    const [deptForm, setDeptForm] = useState({ name: '', description: '', city: '', isActive: true });
    const [savingDept, setSavingDept] = useState(false);

    // ── System Prefs ─────────────────────────────────────────────
    const [prefs, setPrefs] = useState({
        escalationThreshold: '48',
        sosRadius: '5',
        smsAlerts: true,
        emailAlerts: true,
        autoAssign: false
    });

    // ── Toast ────────────────────────────────────────────────────
    const [toast, setToast] = useState(null);
    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchDepartments = async () => {
        setDeptLoading(true);
        try {
            const resp = await axios.get('/api/admin/departments', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setDepartments(Array.isArray(resp.data) ? resp.data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setDeptLoading(false);
        }
    };

    useEffect(() => { fetchDepartments(); }, []);

    // ── Profile Update ──────────────────────────────────────────
    const handleProfileSave = async (e) => {
        e.preventDefault();
        if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
            showToast('New passwords do not match.', 'error');
            return;
        }
        setSavingProfile(true);
        try {
            const token = getToken();
            const payload = { name: profile.name, phone: profile.phone };
            if (profile.newPassword) payload.password = profile.newPassword;

            await axios.put(`/api/admin/users/${adminInfo._id || adminInfo.id}`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update localStorage
            const updated = { ...adminInfo, name: profile.name, phone: profile.phone };
            localStorage.setItem('userInfo', JSON.stringify(updated));
            setProfile(p => ({ ...p, currentPassword: '', newPassword: '', confirmPassword: '' }));
            showToast('Profile updated successfully!');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
        } finally {
            setSavingProfile(false);
        }
    };

    // ── Dept Modal ──────────────────────────────────────────────
    const openAddDept = () => {
        setEditingDept(null);
        setDeptForm({ name: '', description: '', city: '', isActive: true });
        setShowDeptModal(true);
    };
    const openEditDept = (dept) => {
        setEditingDept(dept);
        setDeptForm({
            name: dept.name || '',
            description: dept.description || '',
            city: dept.city || '',
            isActive: dept.isActive !== false
        });
        setShowDeptModal(true);
    };
    const handleDeptSave = async (e) => {
        e.preventDefault();
        setSavingDept(true);
        try {
            const token = getToken();
            if (editingDept) {
                await axios.put(`/api/admin/departments/${editingDept._id}`, deptForm, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('Department updated!');
            } else {
                await axios.post('/api/admin/departments', deptForm, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('Department created!');
            }
            setShowDeptModal(false);
            fetchDepartments();
        } catch (err) {
            showToast(err.response?.data?.message || 'Operation failed.', 'error');
        } finally {
            setSavingDept(false);
        }
    };
    const handleDeptDelete = async (id) => {
        if (!window.confirm('Delete this department? This may affect assigned officers and complaints.')) return;
        try {
            await axios.delete(`/api/admin/departments/${id}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            showToast('Department deleted.');
            fetchDepartments();
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed.', 'error');
        }
    };

    const Toggle = ({ value, onChange, label, sub }) => (
        <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
            <div>
                <p className="text-sm font-bold text-slate-800">{label}</p>
                {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
            </div>
            <button
                type="button"
                onClick={() => onChange(!value)}
                className={`relative w-12 h-6 rounded-full transition-colors ${value ? 'bg-indigo-600' : 'bg-slate-200'}`}
            >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${value ? 'right-1' : 'right-7'}`} />
            </button>
        </div>
    );

    return (
        <div className="space-y-8 pb-8">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Header */}
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-xl">
                            <Settings size={24} className="text-indigo-600" />
                        </div>
                        System Settings
                    </h1>
                    <p className="text-slate-500 mt-1 ml-14 text-sm">Manage your profile, departments, and system preferences.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* LEFT: Profile + Prefs */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Profile Card */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 text-white text-center relative">
                            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 70% 20%, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                            <div className="w-20 h-20 rounded-full bg-white/20 border-4 border-white/30 backdrop-blur flex items-center justify-center mx-auto mb-3 text-3xl font-black relative z-10">
                                {(profile.name || 'A').charAt(0).toUpperCase()}
                            </div>
                            <h3 className="font-bold text-lg relative z-10">{profile.name || 'Admin'}</h3>
                            <p className="text-indigo-200 text-sm relative z-10">{profile.email}</p>
                            <span className="mt-2 inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold relative z-10">Admin Account</span>
                        </div>
                        <form onSubmit={handleProfileSave} className="p-6 space-y-4">
                            <InputField label="Full Name" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} icon={User} placeholder="Your name" />
                            <InputField label="Email" value={profile.email} disabled icon={Mail} />
                            <InputField label="Phone" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} icon={Phone} placeholder="+91 XXXXXXXX" />

                            <div className="border-t border-slate-100 pt-4">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Change Password</p>
                                <div className="space-y-3">
                                    {[
                                        { key: 'newPassword', label: 'New Password', vis: 'new' },
                                        { key: 'confirmPassword', label: 'Confirm Password', vis: 'conf' }
                                    ].map(({ key, label, vis }) => (
                                        <div key={key}>
                                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
                                            <div className="relative">
                                                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type={showPasswords[vis] ? 'text' : 'password'}
                                                    value={profile[key]}
                                                    onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                                                    placeholder="Leave blank to keep"
                                                    className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                                                />
                                                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPasswords(p => ({ ...p, [vis]: !p[vis] }))}>
                                                    {showPasswords[vis] ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all disabled:opacity-60"
                            >
                                {savingProfile ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                                {savingProfile ? 'Saving...' : 'Save Profile'}
                            </button>
                        </form>
                    </div>

                    {/* System Preferences */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                            <div className="p-2 bg-orange-50 rounded-xl"><Bell size={18} className="text-orange-500" /></div>
                            <h3 className="font-bold text-slate-900">Alert & System Config</h3>
                        </div>
                        <div className="p-5 space-y-1">
                            <Toggle
                                value={prefs.smsAlerts}
                                onChange={v => setPrefs(p => ({ ...p, smsAlerts: v }))}
                                label="SMS Alerts"
                                sub="Send status updates via SMS"
                            />
                            <Toggle
                                value={prefs.emailAlerts}
                                onChange={v => setPrefs(p => ({ ...p, emailAlerts: v }))}
                                label="Email Notifications"
                                sub="Citizen email updates"
                            />
                            <Toggle
                                value={prefs.autoAssign}
                                onChange={v => setPrefs(p => ({ ...p, autoAssign: v }))}
                                label="Auto-Assign Complaints"
                                sub="Assign to available officer"
                            />
                            <div className="pt-3 space-y-3">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Escalation After</label>
                                    <select value={prefs.escalationThreshold} onChange={e => setPrefs(p => ({ ...p, escalationThreshold: e.target.value }))}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500">
                                        <option value="24">24 Hours</option>
                                        <option value="48">48 Hours</option>
                                        <option value="72">72 Hours</option>
                                        <option value="168">1 Week</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">SOS Broadcast Radius</label>
                                    <select value={prefs.sosRadius} onChange={e => setPrefs(p => ({ ...p, sosRadius: e.target.value }))}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500">
                                        <option value="2">2 km</option>
                                        <option value="5">5 km</option>
                                        <option value="10">10 km</option>
                                        <option value="20">20 km</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                
                
            </div>

            {showDeptModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingDept ? 'Edit Department' : 'Add Department'}
                            </h2>
                            <button onClick={() => setShowDeptModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleDeptSave} className="p-6 space-y-4">
                            <InputField label="Department Name *" value={deptForm.name} onChange={e => setDeptForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Water Works, Police, Health" icon={Building2} />
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description *</label>
                                <textarea
                                    rows="3"
                                    value={deptForm.description}
                                    onChange={e => setDeptForm(f => ({ ...f, description: e.target.value }))}
                                    placeholder="What does this department handle?"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-none"
                                />
                            </div>
                            <InputField label="City" value={deptForm.city} onChange={e => setDeptForm(f => ({ ...f, city: e.target.value }))} placeholder="e.g. Delhi, Mumbai, Bangalore" icon={MapPin} />
                            {/* Active Status Toggle */}
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Active Status</p>
                                    <p className="text-xs text-slate-400 mt-0.5">Department is currently operational</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setDeptForm(f => ({ ...f, isActive: !f.isActive }))}
                                    className={`relative w-12 h-6 rounded-full transition-colors ${deptForm.isActive ? 'bg-indigo-600' : 'bg-slate-200'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${deptForm.isActive ? 'right-1' : 'right-7'}`} />
                                </button>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowDeptModal(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={savingDept} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                                    {savingDept ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                                    {savingDept ? 'Saving...' : editingDept ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SystemSettings;

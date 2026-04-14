import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Search, User, Shield, MoreVertical, Plus, Lock, X, AlertCircle,
    Users, Building2, CheckCircle, RefreshCw, Edit2, Trash2,
    UserCheck, ChevronDown, Phone, Mail, MapPin
} from 'lucide-react';
import axios from 'axios';
import LocationSearchSelect from '../../components/common/LocationSearchSelect';

const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;

const ROLES = ['All', 'Citizen', 'Officer', 'RescueTeam', 'Admin'];
const ROLE_GRADIENTS = {
    Citizen: 'from-violet-500 to-purple-600',
    Officer: 'from-blue-500 to-indigo-600',
    RescueTeam: 'from-red-500 to-rose-600',
    Admin: 'from-slate-700 to-slate-900',
};
const ROLE_BADGE = {
    Citizen: 'bg-violet-50 text-violet-700 border-violet-100',
    Officer: 'bg-blue-50 text-blue-700 border-blue-100',
    RescueTeam: 'bg-red-50 text-red-700 border-red-100',
    Admin: 'bg-slate-50 text-slate-700 border-slate-200',
};

const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-bold
        ${type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

// ── ModalForm is defined OUTSIDE UserManagement so React never remounts it
// ── on each keystroke (which would lose input focus).
const ModalForm = ({ title, onClose, onSubmit, isEdit, formData, setFormData, departments, cities }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl">
                <h2 className="text-xl font-bold text-slate-900">{title}</h2>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={onSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name *</label>
                        <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder="John Doe" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email *</label>
                        <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder="user@example.com" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">{isEdit ? 'New Password' : 'Password *'}</label>
                        <input type="password" required={!isEdit} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder={isEdit ? 'Blank = no change' : 'Password'} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone *</label>
                        <input required type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder="9876543210" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                        <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value, department: '' })}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500">
                            <option value="Citizen">Citizen</option>
                            <option value="Officer">Officer</option>
                            <option value="RescueTeam">Rescue Team</option>
                            <option value="Admin">Admin</option>
                        </select>
                    </div>
                    {(formData.role === 'Officer' || formData.role === 'Citizen' || formData.role === 'RescueTeam') && (
                        <>
                            {formData.role === 'Officer' && (
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department *</label>
                                    <select required value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500">
                                        <option value="">Select</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                </div>
                            )}
                            {formData.role === 'RescueTeam' ? (
                                <>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Search Location</label>
                                        <LocationSearchSelect
                                            value={formData.city}
                                            onLocationSelect={(loc) => {
                                                if (loc) {
                                                    setFormData(prev => ({ ...prev, latitude: loc.latitude, longitude: loc.longitude, city: loc.city }));
                                                }
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Latitude *</label>
                                        <input required type="number" step="any" value={formData.latitude} onChange={e => setFormData({ ...formData, latitude: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder="e.g. 9.9816" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Longitude *</label>
                                        <input required type="number" step="any" value={formData.longitude} onChange={e => setFormData({ ...formData, longitude: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500" placeholder="e.g. 76.2999" />
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-[11px] text-indigo-500 font-medium mt-1 flex items-center gap-1">
                                            <span>ℹ️</span> Search above to auto-detect coordinates and city, or securely specify explicitly yourself.
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">City *</label>
                                    {formData.role === 'Officer' ? (
                                        <select
                                            required
                                            value={formData.city}
                                            onChange={e => setFormData({ ...formData, city: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                                        >
                                            <option value="">Select City</option>
                                            {cities.map(city => (
                                                <option key={city} value={city}>{city}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <LocationSearchSelect
                                            value={formData.city}
                                            onLocationSelect={loc => setFormData({ ...formData, city: loc ? loc.city : '' })}
                                            placeholder="Search & select city…"
                                            required
                                        />
                                    )}
                                    <p className="text-[11px] text-indigo-500 font-medium mt-1.5 flex items-center gap-1">
                                        <span>ℹ️</span> {formData.role === 'Officer' ? "This city will appear in citizens' complaint form." : "Default city for user documents."}
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </div>
                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all">
                        {isEdit ? 'Update User' : 'Add User'}
                    </button>
                </div>
            </form>
        </div>
    </div>
);

const UserManagement = () => {
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [toast, setToast] = useState(null);
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'Citizen', phone: '', department: '', city: '', latitude: '', longitude: ''
    });

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const token = getToken();
            const url = filter !== 'All' ? `/api/admin/users/role/${filter}` : '/api/admin/users';
            const resp = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
            setUsers(Array.isArray(resp.data) ? resp.data : []);
        } catch (err) {
            console.error(err);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    const fetchDepartments = async () => {
        try {
            const resp = await axios.get('/api/admin/departments', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setDepartments(Array.isArray(resp.data) ? resp.data : []);
        } catch (err) { setDepartments([]); }
    };

    const fetchCities = async () => {
        try {
            const resp = await axios.get('/api/admin/all-cities', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setCities(Array.isArray(resp.data) ? resp.data : []);
        } catch {
            // Comprehensive fallback city list
            setCities([
                'Agra', 'Ahmedabad', 'Ajmer', 'Aligarh', 'Allahabad (Prayagraj)', 'Alwar',
                'Ambala', 'Amravati', 'Amritsar', 'Aurangabad', 'Bareilly', 'Bengaluru',
                'Bhavnagar', 'Bhilai', 'Bhopal', 'Bhubaneswar', 'Bikaner', 'Chandigarh',
                'Chennai', 'Coimbatore', 'Cuttack', 'Dehradun', 'Delhi', 'Dhanbad',
                'Durgapur', 'Erode', 'Faridabad', 'Ghaziabad', 'Gorakhpur', 'Gurgaon',
                'Guwahati', 'Gwalior', 'Hubli-Dharwad', 'Hyderabad', 'Indore', 'Jabalpur',
                'Jaipur', 'Jalandhar', 'Jammu', 'Jamshedpur', 'Jodhpur', 'Kanpur',
                'Kochi', 'Kolhapur', 'Kolkata', 'Kota', 'Kozhikode', 'Ludhiana',
                'Madurai', 'Mangaluru', 'Meerut', 'Moradabad', 'Mumbai', 'Mysuru',
                'Nagpur', 'Nashik', 'Navi Mumbai', 'Nellore', 'Noida', 'Patna',
                'Puducherry', 'Pune', 'Raipur', 'Rajkot', 'Ranchi', 'Salem',
                'Siliguri', 'Solapur', 'Srinagar', 'Surat', 'Thane', 'Tiruchirappalli',
                'Tirupati', 'Tiruppur', 'Udaipur', 'Ujjain', 'Vadodara', 'Varanasi',
                'Vijayawada', 'Visakhapatnam', 'Warangal'
            ].sort());
        }
    };

    useEffect(() => { fetchUsers(); }, [fetchUsers]);
    useEffect(() => { fetchDepartments(); fetchCities(); }, []);

    // Role counts (from 'All' users)
    const [allUsers, setAllUsers] = useState([]);
    useEffect(() => {
        (async () => {
            try {
                const resp = await axios.get('/api/admin/users', { headers: { Authorization: `Bearer ${getToken()}` } });
                setAllUsers(Array.isArray(resp.data) ? resp.data : []);
            } catch { setAllUsers([]); }
        })();
    }, []);

    const roleCounts = ['Citizen', 'Officer', 'RescueTeam', 'Admin'].reduce((acc, r) => {
        acc[r] = allUsers.filter(u => u.role === r).length;
        return acc;
    }, {});

    // Dept counts from allUsers officers
    const deptCounts = departments.map(d => ({
        ...d,
        count: allUsers.filter(u => u.department?._id === d._id || u.department === d._id).length
    }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/admin/users', formData, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setShowAddModal(false);
            setFormData({ name: '', email: '', password: '', role: 'Citizen', phone: '', department: '', city: '', latitude: '', longitude: '' });
            fetchUsers();
            showToast('User created successfully!');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to create user.', 'error');
        }
    };

    const handleDelete = async (userId, name) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
        try {
            await axios.delete(`/api/admin/users/${userId}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            fetchUsers();
            showToast('User deleted.');
        } catch (err) {
            showToast('Failed to delete user.', 'error');
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name, email: user.email, password: '',
            role: user.role, phone: user.phone || '',
            department: user.department?._id || '', city: user.city || '',
            latitude: (user.location && user.location.coordinates && user.location.coordinates.length > 0) ? user.location.coordinates[1] : '',
            longitude: (user.location && user.location.coordinates && user.location.coordinates.length > 0) ? user.location.coordinates[0] : ''
        });
        setShowEditModal(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const payload = { name: formData.name, email: formData.email, role: formData.role, phone: formData.phone, department: formData.department, city: formData.city };
            if (formData.role === 'RescueTeam') {
                payload.latitude = formData.latitude;
                payload.longitude = formData.longitude;
            }
            if (formData.password) payload.password = formData.password;
            await axios.put(`/api/admin/users/${editingUser._id}`, payload, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setShowEditModal(false);
            fetchUsers();
            showToast('User updated successfully!');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to update user.', 'error');
        }
    };

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );


    return (
        <div className="space-y-6 pb-8">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">User Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Manage accounts, roles, and permissions.</p>
                </div>
                <button
                    onClick={() => { setFormData({ name: '', email: '', password: '', role: 'Citizen', phone: '', department: '', city: '', latitude: '', longitude: '' }); setShowAddModal(true); }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/30 text-sm"
                >
                    <Plus size={18} /> Add New User
                </button>
            </header>

            {/* Role Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {['Citizen', 'Officer', 'RescueTeam', 'Admin'].map(r => (
                    <button
                        key={r}
                        onClick={() => setFilter(r)}
                        className={`relative overflow-hidden rounded-2xl p-5 text-left transition-all shadow-sm border-2
                            ${filter === r ? 'border-indigo-400 ring-2 ring-indigo-300' : 'border-transparent hover:border-slate-200'}`}
                    >
                        <div className={`absolute inset-0 bg-gradient-to-br ${ROLE_GRADIENTS[r]} opacity-${filter === r ? '100' : '10'} transition-opacity`} />
                        <div className="relative z-10">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3
                                ${filter === r ? 'bg-white/20' : 'bg-gradient-to-br ' + ROLE_GRADIENTS[r]}`}>
                                {r === 'Citizen' ? <User size={20} className={filter === r ? 'text-white' : 'text-white'} /> :
                                    r === 'Officer' ? <Shield size={20} className="text-white" /> :
                                        r === 'RescueTeam' ? <UserCheck size={20} className="text-white" /> :
                                            <Lock size={20} className="text-white" />}
                            </div>
                            <p className={`text-3xl font-black ${filter === r ? 'text-white' : 'text-slate-900'}`}>{roleCounts[r] ?? 0}</p>
                            <p className={`text-sm font-semibold mt-0.5 ${filter === r ? 'text-white/80' : 'text-slate-600'}`}>
                                {r === 'RescueTeam' ? 'Rescue Team' : r + 's'}
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Dept distribution (Officers view) */}
            {deptCounts.filter(d => d.count > 0).length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Building2 size={18} className="text-blue-600" />
                        <h3 className="font-bold text-slate-900">Officers by Department</h3>
                        <span className="text-xs text-slate-400 ml-auto">Click a card to filter</span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {deptCounts.filter(d => d.count > 0).map(d => (
                            <div key={d._id} className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-100 rounded-xl hover:border-blue-300 transition-colors cursor-default">
                                <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0">
                                    {d.count}
                                </div>
                                <span className="text-sm font-bold text-slate-800">{d.name}</span>
                                {d.city && <span className="text-xs text-slate-400">· {d.city}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Warning if no departments */}
            {departments.length === 0 && !loading && (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3 text-amber-800">
                    <AlertCircle className="shrink-0" size={20} />
                    <div>
                        <p className="font-bold text-sm">No Departments Found</p>
                        <p className="text-xs mt-1">
                            <Link to="/admin/settings" className="underline font-bold">Add departments in Settings</Link> before registering officers.
                        </p>
                    </div>
                </div>
            )}

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Filters & Search */}
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex gap-2 overflow-x-auto">
                        {ROLES.map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all
                                    ${filter === f ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                            >
                                {f === 'RescueTeam' ? 'Rescue Team' : f}
                                {f !== 'All' && roleCounts[f] !== undefined && (
                                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-xs ${filter === f ? 'bg-white/20' : 'bg-slate-200 text-slate-500'}`}>
                                        {roleCounts[f]}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full sm:w-64 flex-shrink-0">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search name or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-sm"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/70 border-b border-slate-100">
                                <th className="p-4 pl-6 font-semibold text-slate-500 text-xs uppercase tracking-wider">User</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Role</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Department</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Contact</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center">
                                        <RefreshCw size={24} className="animate-spin text-slate-300 mx-auto mb-2" />
                                        <p className="text-slate-400 text-sm">Loading users...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center">
                                        <Users size={36} className="mx-auto text-slate-200 mb-3" />
                                        <p className="text-slate-500 font-medium">No users found</p>
                                        {search && <p className="text-slate-400 text-sm mt-1">Try a different search term</p>}
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user._id} className="group hover:bg-slate-50/70 transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ROLE_GRADIENTS[user.role] || 'from-slate-400 to-slate-600'} flex items-center justify-center font-black text-white text-sm flex-shrink-0`}>
                                                    {user.name?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">{user.name}</p>
                                                    <p className="text-xs text-slate-500">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${ROLE_BADGE[user.role] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                                {user.role === 'RescueTeam' ? 'Rescue Team' : user.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                {user.department?.name && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Building2 size={14} className="text-slate-400 flex-shrink-0" />
                                                        <span className="text-sm text-slate-700 font-medium">{user.department.name}</span>
                                                    </div>
                                                )}
                                                {user.city && (
                                                    <div className="flex items-center gap-1.5">
                                                        <MapPin size={13} className="text-indigo-400 flex-shrink-0" />
                                                        <span className="text-xs text-slate-500 font-medium">{user.city}</span>
                                                    </div>
                                                )}
                                                {!user.department && !user.city && (
                                                    <span className="text-slate-400 text-sm italic">—</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-xs text-slate-500 space-y-0.5">
                                                {user.phone && (
                                                    <p className="flex items-center gap-1"><Phone size={10} className="text-slate-400" /> {user.phone}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 pr-6">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => handleEdit(user)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 rounded-lg transition-all"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={15} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user._id, user.name)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer count */}
                {!loading && filteredUsers.length > 0 && (
                    <div className="p-4 border-t border-slate-100 text-xs text-slate-400 font-medium">
                        Showing {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'}
                        {filter !== 'All' && ` · Filtered by ${filter === 'RescueTeam' ? 'Rescue Team' : filter}`}
                        {search && ` · Search: "${search}"`}
                    </div>
                )}
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <ModalForm
                    title="Add New User"
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleSubmit}
                    isEdit={false}
                    formData={formData}
                    setFormData={setFormData}
                    departments={departments}
                    cities={cities}
                />
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <ModalForm
                    title={`Edit: ${editingUser?.name}`}
                    onClose={() => { setShowEditModal(false); setEditingUser(null); }}
                    onSubmit={handleUpdate}
                    isEdit={true}
                    formData={formData}
                    setFormData={setFormData}
                    departments={departments}
                    cities={cities}
                />
            )}
        </div>
    );
};

export default UserManagement;

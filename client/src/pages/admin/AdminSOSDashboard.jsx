import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    AlertTriangle, User, Clock, MapPin, Phone, Shield, Activity,
    Search, RefreshCw, Eye, X, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';

const AdminSOSDashboard = () => {
    const [allSOS, setAllSOS] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedSOS, setSelectedSOS] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAllSOS();
    }, []);

    const fetchAllSOS = async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            setError(null);

            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                setError('No authentication token found. Please log in again.');
                return;
            }

            const response = await axios.get('/api/sos', {
                headers: { Authorization: `Bearer ${token}` }
            });

            const sosData = Array.isArray(response.data) ? response.data : [];
            console.log(`[AdminSOSDashboard] Fetched ${sosData.length} SOS alerts`);
            setAllSOS(sosData);
        } catch (err) {
            console.error('[AdminSOSDashboard] Error fetching SOS:', err);
            setError(err.response?.data?.message || 'Failed to fetch SOS alerts. Please try again.');
            setAllSOS([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleSOSClick = async (sos) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get(`/api/sos/${sos._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedSOS(response.data);
            setDetailsModalOpen(true);
        } catch (err) {
            console.error('Error fetching SOS details:', err);
            // Fallback to the list data
            setSelectedSOS(sos);
            setDetailsModalOpen(true);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Active': return 'bg-red-100 text-red-700 border-red-200';
            case 'Assigned': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'Responding': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Resolved': return 'bg-green-100 text-green-700 border-green-200';
            case 'False Alarm': return 'bg-slate-100 text-slate-700 border-slate-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return 'bg-red-50 text-red-600 border-red-200';
            case 'High': return 'bg-orange-50 text-orange-600 border-orange-200';
            case 'Medium': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
            default: return 'bg-green-50 text-green-600 border-green-200';
        }
    };

    const getEmergencyTypeColor = (type) => {
        switch (type) {
            case 'Women Safety':
            case 'Harassment':
            case 'Domestic Violence':
                return 'bg-pink-100 text-pink-700';
            case 'Medical':
                return 'bg-red-100 text-red-700';
            case 'Fire':
                return 'bg-orange-100 text-orange-700';
            case 'Crime':
                return 'bg-purple-100 text-purple-700';
            case 'Accident':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-slate-100 text-slate-700';
        }
    };

    const filteredSOS = allSOS.filter(sos => {
        const matchesFilter = filter === 'All' || sos.status === filter;
        const searchLower = search.toLowerCase();
        const matchesSearch =
            (sos._id || '').toLowerCase().includes(searchLower) ||
            (sos.emergencyType || '').toLowerCase().includes(searchLower) ||
            (sos.description || '').toLowerCase().includes(searchLower) ||
            (sos.citizen?.name || '').toLowerCase().includes(searchLower) ||
            (sos.callerName || '').toLowerCase().includes(searchLower) ||
            (sos.citizen?.phone || '').toLowerCase().includes(searchLower) ||
            (sos.phoneNumber || '').toLowerCase().includes(searchLower) ||
            (sos.location?.address || '').toLowerCase().includes(searchLower);
        return matchesFilter && matchesSearch;
    });

    // Stats
    const activeCount = allSOS.filter(s => s.status === 'Active').length;
    const respondingCount = allSOS.filter(s => s.status === 'Responding').length;
    const assignedCount = allSOS.filter(s => s.status === 'Assigned').length;
    const resolvedCount = allSOS.filter(s => s.status === 'Resolved').length;

    const stats = [
        {
            label: 'Active SOS',
            value: activeCount,
            subtext: 'Requires Immediate Action',
            color: 'red',
            icon: AlertTriangle,
            pulse: activeCount > 0
        },
        {
            label: 'Assigned',
            value: assignedCount,
            subtext: 'Teams Assigned',
            color: 'yellow',
            icon: User,
            pulse: false
        },
        {
            label: 'Responding',
            value: respondingCount,
            subtext: 'Teams On-Route',
            color: 'blue',
            icon: Activity,
            pulse: false
        },
        {
            label: 'Resolved',
            value: resolvedCount,
            subtext: 'Successfully Closed',
            color: 'green',
            icon: CheckCircle,
            pulse: false
        },
    ];

    const colorMap = {
        red: { bg: 'bg-red-50', text: 'text-red-600', bold: 'text-red-600', sub: 'text-red-700' },
        yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', bold: 'text-yellow-600', sub: 'text-yellow-700' },
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', bold: 'text-blue-600', sub: 'text-blue-700' },
        green: { bg: 'bg-green-50', text: 'text-green-600', bold: 'text-green-600', sub: 'text-green-700' },
        indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', bold: 'text-indigo-600', sub: 'text-indigo-700' },
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">All SOS Alerts</h1>
                    <p className="text-slate-500 mt-1">Monitor and manage all emergency SOS requests</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-xs text-slate-500">Total Alerts</p>
                        <p className="text-2xl font-bold text-indigo-600">{allSOS.length}</p>
                    </div>
                    <button
                        onClick={() => fetchAllSOS(true)}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
                    >
                        {refreshing ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <RefreshCw size={16} />
                        )}
                        Refresh
                    </button>
                </div>
            </header>

            {/* Error Banner */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-red-800">Error Loading SOS Alerts</p>
                        <p className="text-red-600 text-sm mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const c = colorMap[stat.color];
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="relative bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                                    <h3 className={`text-3xl font-bold mt-2 ${c.bold}`}>{stat.value}</h3>
                                    <p className={`text-xs mt-1 font-bold ${c.sub}`}>{stat.subtext}</p>
                                </div>
                                <div className={`p-3 ${c.bg} ${c.text} rounded-xl relative z-10`}>
                                    <Icon size={24} />
                                </div>
                            </div>
                            {stat.pulse && (
                                <div className="absolute inset-0 bg-red-50/40 animate-pulse rounded-2xl pointer-events-none" />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* SOS Alerts Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                {/* Table Header / Filters */}
                <div className="p-6 border-b border-slate-100">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        <h2 className="text-xl font-bold text-slate-900">
                            SOS Alerts
                            <span className="ml-2 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-sm rounded-lg">
                                {filteredSOS.length}
                            </span>
                        </h2>
                        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                            {/* Search */}
                            <div className="relative flex-1 min-w-[200px]">
                                <input
                                    type="text"
                                    placeholder="Search by name, type, location..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                />
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                            {/* Filter buttons */}
                            <div className="flex flex-wrap gap-2">
                                {['All', 'Active', 'Assigned', 'Responding', 'Resolved', 'False Alarm'].map((f) => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${filter === f
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-4 pl-6 font-semibold text-slate-500 text-xs uppercase tracking-wider">ID & Time</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Citizen</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Emergency Type</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Location</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Priority</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 size={32} className="text-indigo-500 animate-spin" />
                                            <p className="text-slate-500 font-medium">Loading SOS alerts...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredSOS.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <AlertTriangle size={40} className="text-slate-300" />
                                            <p className="text-slate-500 font-medium">
                                                {allSOS.length === 0 ? 'No SOS alerts found in the system' : 'No alerts match your search/filter'}
                                            </p>
                                            {search || filter !== 'All' ? (
                                                <button
                                                    onClick={() => { setSearch(''); setFilter('All'); }}
                                                    className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-semibold hover:bg-indigo-200 transition-colors"
                                                >
                                                    Clear Filters
                                                </button>
                                            ) : null}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredSOS.map((sos) => (
                                    <tr
                                        key={sos._id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => handleSOSClick(sos)}
                                    >
                                        <td className="p-4 pl-6">
                                            <span className="font-mono text-xs font-bold text-slate-500 block">
                                                #{sos._id?.slice(-6).toUpperCase()}
                                            </span>
                                            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                                <Clock size={12} />
                                                {new Date(sos.createdAt).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                                    {sos.citizen?.name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">
                                                        {sos.callerName || sos.citizen?.name || 'Unknown'}
                                                    </p>
                                                    <p className="text-xs text-slate-500 font-bold">
                                                        {sos.citizen?.phone || sos.phoneNumber || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-bold ${getEmergencyTypeColor(sos.emergencyType)}`}>
                                                {sos.emergencyType || '—'}
                                            </span>
                                            {sos.description && (
                                                <p className="text-xs text-slate-500 mt-1 max-w-[160px] truncate">
                                                    {sos.description}
                                                </p>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-start gap-1 text-xs text-slate-500 max-w-[160px]">
                                                <MapPin size={12} className="flex-shrink-0 mt-0.5" />
                                                <span className="line-clamp-2">
                                                    {sos.location?.address || 'Location unavailable'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getPriorityColor(sos.priority)}`}>
                                                {sos.priority || '—'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusColor(sos.status)}`}>
                                                {sos.status || '—'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSOSClick(sos);
                                                }}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors ml-auto"
                                            >
                                                <Eye size={12} />
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Details Modal */}
            {detailsModalOpen && selectedSOS && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 rounded-t-2xl flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">SOS Alert Details</h2>
                                <p className="text-slate-500 mt-1">
                                    ID: <span className="font-mono font-bold">#{selectedSOS._id?.slice(-6).toUpperCase()}</span>
                                </p>
                            </div>
                            <button
                                onClick={() => setDetailsModalOpen(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X size={20} className="text-slate-600" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Status Badges */}
                            <div className="flex flex-wrap gap-3">
                                <span className={`px-3 py-1.5 rounded-lg text-sm font-bold border ${getStatusColor(selectedSOS.status)}`}>
                                    Status: {selectedSOS.status}
                                </span>
                                <span className={`px-3 py-1.5 rounded-lg text-sm font-bold border ${getPriorityColor(selectedSOS.priority)}`}>
                                    Priority: {selectedSOS.priority}
                                </span>
                                <span className={`px-3 py-1.5 rounded-lg text-sm font-bold ${getEmergencyTypeColor(selectedSOS.emergencyType)}`}>
                                    {selectedSOS.emergencyType}
                                </span>
                            </div>

                            {/* Emergency Info + Timeline Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Emergency Information</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Emergency Type</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.emergencyType}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Description</label>
                                            <p className="text-slate-700 mt-1 leading-relaxed">{selectedSOS.description || '—'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Timeline</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Alert Created</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {new Date(selectedSOS.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                        {selectedSOS.respondedAt && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Response Time</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {new Date(selectedSOS.respondedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        )}
                                        {selectedSOS.resolvedAt && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolved At</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {new Date(selectedSOS.resolvedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        )}
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Response Duration</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {selectedSOS.respondedAt
                                                    ? `${Math.round((new Date(selectedSOS.respondedAt) - new Date(selectedSOS.createdAt)) / 60000)} minutes`
                                                    : 'Not responded yet'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Citizen Info */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Citizen Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Name</label>
                                        <p className="font-semibold text-slate-900 mt-1">{selectedSOS.callerName || selectedSOS.citizen?.name || '—'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Phone</label>
                                        <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.phone || selectedSOS.phoneNumber || '—'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Email</label>
                                        <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.email || '—'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Gender</label>
                                        <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.gender || '—'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">City</label>
                                        <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.city || '—'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Location */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Location</h3>
                                <div className="mt-4 p-4 bg-slate-50 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Address</label>
                                        <p className="font-semibold text-slate-900 mt-1">
                                            {selectedSOS.location?.address || 'Address unavailable'}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Coordinates</label>
                                        <p className="font-semibold text-slate-900 mt-1 font-mono text-sm">
                                            {selectedSOS.location?.coordinates
                                                ? `${selectedSOS.location.coordinates[1]?.toFixed(4)}, ${selectedSOS.location.coordinates[0]?.toFixed(4)}`
                                                : 'Unavailable'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Assigned Rescue Team */}
                            {selectedSOS.assignedRescueTeam && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Assigned Rescue Team</h3>
                                    <div className="mt-4 border border-slate-200 rounded-xl p-4">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                                {selectedSOS.assignedRescueTeam.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{selectedSOS.assignedRescueTeam.name}</p>
                                                <p className="text-sm text-slate-500">{selectedSOS.assignedRescueTeam.role || 'RescueTeam'}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-600">
                                            <div className="flex items-center gap-2">
                                                <Phone size={14} className="text-slate-400" />
                                                {selectedSOS.assignedRescueTeam.phone || '—'}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin size={14} className="text-slate-400" />
                                                {selectedSOS.assignedRescueTeam.city || '—'}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Shield size={14} className="text-slate-400" />
                                                {selectedSOS.assignedRescueTeam.email || '—'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Resolution Notes */}
                            {selectedSOS.status === 'Resolved' && selectedSOS.notes?.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Resolution Notes</h3>
                                    <div className="mt-4 p-4 bg-green-50 rounded-xl">
                                        <p className="text-slate-700 leading-relaxed">
                                            {selectedSOS.notes[selectedSOS.notes.length - 1].note}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-6 rounded-b-2xl flex justify-end">
                            <button
                                onClick={() => setDetailsModalOpen(false)}
                                className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminSOSDashboard;

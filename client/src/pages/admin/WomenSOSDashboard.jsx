import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, User, Clock, MapPin, Phone, Calendar, Filter, Search, Shield, Activity } from 'lucide-react';

const WomenSOSDashboard = () => {
    const [womenSOSAlerts, setWomenSOSAlerts] = useState([]);
    const [womenStaff, setWomenStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedSOS, setSelectedSOS] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);

    useEffect(() => {
        console.log('🚀 Starting Women SOS data fetch...');
        fetchWomenSOSData();
    }, []);

    const fetchWomenSOSData = async () => {
        try {
            console.log('Fetching user info from local storage...');
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                console.error('❌ No authentication token found');
                setLoading(false);
                return;
            }

            console.log('✅ Token found, making API calls...');

            console.log('Fetching women SOS data...');

            // Fetch all SOS alerts and rescue team members
            const [sosResponse, staffResponse] = await Promise.all([
                axios.get('/api/sos', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching SOS:', err.response?.status, err.response?.data);
                    return { data: [] };
                }),
                axios.get('/api/admin/users/role/RescueTeam', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching staff:', err.response?.status, err.response?.data);
                    return { data: [] };
                })
            ]);

            console.log('SOS Response:', sosResponse.data?.length || 0, 'alerts');
            console.log('Staff Response:', staffResponse.data?.length || 0, 'staff members');

            // Filter SOS alerts for women-related emergencies
            const womenRelatedSOS = (sosResponse.data || []).filter(sos => {
                const isWomenEmergency =
                    sos.emergencyType === 'Women Safety' ||
                    sos.emergencyType === 'Harassment' ||
                    sos.emergencyType === 'Domestic Violence' ||
                    (
                        sos.emergencyType === 'Crime' && (
                            sos.description?.toLowerCase().includes('women') ||
                            sos.description?.toLowerCase().includes('female') ||
                            sos.description?.toLowerCase().includes('girl') ||
                            sos.description?.toLowerCase().includes('harass') ||
                            sos.description?.toLowerCase().includes('assault')
                        )
                    ) ||
                    sos.citizen?.gender === 'Female';

                console.log(`SOS ${sos._id}: ${sos.emergencyType} | citizen gender: ${sos.citizen?.gender} - Women related: ${isWomenEmergency}`);
                return isWomenEmergency;
            });

            // Filter women staff
            const womenStaffMembers = (staffResponse.data || []).filter(staff =>
                staff.gender === 'Female'
            );

            console.log('Filtered women SOS:', womenRelatedSOS.length);
            console.log('Filtered women staff:', womenStaffMembers.length);

            setWomenSOSAlerts(womenRelatedSOS);
            setWomenStaff(womenStaffMembers);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching women SOS data:', error);
            setWomenSOSAlerts([]);
            setWomenStaff([]);
            setLoading(false);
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
        } catch (error) {
            console.error('Error fetching SOS details:', error);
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

    const filteredSOSAlerts = womenSOSAlerts.filter(sos => {
        const matchesFilter = filter === 'All' || sos.status === filter;
        const matchesSearch = sos._id.toLowerCase().includes(search.toLowerCase()) ||
            sos.description?.toLowerCase().includes(search.toLowerCase()) ||
            sos.citizen?.name?.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const activeSOSCount = womenSOSAlerts.filter(sos => sos.status === 'Active').length;
    const respondingSOSCount = womenSOSAlerts.filter(sos => sos.status === 'Responding').length;
    const assignedSOSCount = womenSOSAlerts.filter(sos => sos.status === 'Assigned').length;
    const resolvedTodayCount = womenSOSAlerts.filter(sos =>
        sos.status === 'Resolved' &&
        new Date(sos.resolvedAt).toDateString() === new Date().toDateString()
    ).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Women Safety SOS</h1>
                    <p className="text-slate-500 mt-1">Monitor and manage women's emergency alerts</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-xs text-slate-500">Active Alerts</p>
                        <p className="text-2xl font-bold text-red-600">{activeSOSCount}</p>
                    </div>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Active SOS</p>
                            <h3 className="text-3xl font-bold text-red-600 mt-2">{activeSOSCount}</h3>
                            <p className="text-red-700 text-xs mt-1 font-bold">Requires Immediate Action</p>
                        </div>
                        <div className="p-3 bg-red-50 text-red-600 rounded-xl relative z-10">
                            <AlertTriangle size={24} />
                        </div>
                        {activeSOSCount > 0 && (
                            <div className="absolute inset-0 bg-red-50/20 animate-pulse rounded-2xl"></div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Assigned</p>
                            <h3 className="text-3xl font-bold text-blue-600 mt-2">{assignedSOSCount}</h3>
                            <p className="text-blue-700 text-xs mt-1 font-bold">Teams Assigned</p>
                        </div>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <Activity size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Resolved Today</p>
                            <h3 className="text-3xl font-bold text-green-600 mt-2">{resolvedTodayCount}</h3>
                            <p className="text-green-700 text-xs mt-1 font-bold">Successfully Closed</p>
                        </div>
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <Shield size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Women Staff</p>
                            <h3 className="text-3xl font-bold text-indigo-600 mt-2">{womenStaff.length}</h3>
                            <p className="text-indigo-700 text-xs mt-1 font-bold">Available Responders</p>
                        </div>
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <User size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Women Staff Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900">Women Safety Staff</h2>
                    <p className="text-slate-500 text-sm mt-1">Female rescue team members available for women's emergencies</p>
                </div>
                <div className="p-6">
                    {womenStaff.length === 0 ? (
                        <div className="text-center py-8">
                            <User size={48} className="text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">No women staff found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {womenStaff.map((staff) => (
                                <div key={staff._id} className="border border-slate-200 rounded-xl p-4 hover:shadow-lg transition-shadow">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                                            {staff.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{staff.name}</h3>
                                            <p className="text-sm text-slate-500">{staff.email}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Phone size={14} className="text-slate-400" />
                                            <span className="text-slate-700">{staff.phone}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <MapPin size={14} className="text-slate-400" />
                                            <span className="text-slate-700">{staff.city}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <Shield size={14} className="text-slate-400" />
                                            <span className="text-slate-700">{staff.department?.name}</span>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-slate-100">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${staff.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {staff.isOnline ? 'Online' : 'Offline'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* SOS Alerts Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="p-6 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h2 className="text-xl font-bold text-slate-900">Women's SOS Alerts</h2>
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-initial">
                                <input
                                    type="text"
                                    placeholder="Search SOS alerts..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                                />
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                            <div className="flex gap-2">
                                {['All', 'Active', 'Assigned', 'Responding', 'Resolved', 'False Alarm'].map((f) => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${filter === f
                                            ? 'bg-pink-600 text-white'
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

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-4 pl-6 font-semibold text-slate-500 text-xs uppercase tracking-wider">ID & Time</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Citizen</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Emergency</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Location</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Priority</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan="7" className="p-8 text-center text-slate-500">Loading women's SOS alerts...</td></tr>
                            ) : filteredSOSAlerts.length === 0 ? (
                                <tr><td colSpan="7" className="p-8 text-center text-slate-500">No women's SOS alerts found</td></tr>
                            ) : (
                                filteredSOSAlerts.map((sos) => (
                                    <tr
                                        key={sos._id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => handleSOSClick(sos)}
                                    >
                                        <td className="p-4 pl-6">
                                            <span className="font-mono text-xs font-bold text-slate-500 block">#{sos._id.slice(-6).toUpperCase()}</span>
                                            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                                <Clock size={12} />
                                                {new Date(sos.createdAt).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">
                                                    {sos.citizen?.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">{sos.citizen?.name}</p>
                                                    <p className="text-xs text-slate-500">{sos.citizen?.phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="font-bold text-slate-900 text-sm line-clamp-2">{sos.emergencyType}</p>
                                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{sos.description}</p>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1 text-xs text-slate-500">
                                                <MapPin size={12} />
                                                <span className="line-clamp-1">{sos.location?.address || 'Location unavailable'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getPriorityColor(sos.priority)}`}>
                                                {sos.priority}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusColor(sos.status)}`}>
                                                {sos.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSOSClick(sos);
                                                }}
                                                className="px-3 py-1.5 bg-pink-600 text-white text-xs font-bold rounded-lg hover:bg-pink-700 transition-colors"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* SOS Details Modal */}
            {detailsModalOpen && selectedSOS && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 rounded-t-2xl">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900">Women's SOS Details</h2>
                                    <p className="text-slate-500 mt-1">ID: #{selectedSOS._id.slice(-6).toUpperCase()}</p>
                                </div>
                                <button
                                    onClick={() => setDetailsModalOpen(false)}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <AlertTriangle size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 space-y-6">
                            {/* Emergency Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Emergency Information</h3>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Emergency Type</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.emergencyType}</p>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</label>
                                            <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold mt-1 ${getPriorityColor(selectedSOS.priority)}`}>
                                                {selectedSOS.priority}
                                            </span>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status</label>
                                            <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold mt-1 ${getStatusColor(selectedSOS.status)}`}>
                                                {selectedSOS.status}
                                            </span>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Description</label>
                                            <p className="text-slate-700 mt-2 leading-relaxed">{selectedSOS.description}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Timeline</h3>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Alert Time</label>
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
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolved Time</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {new Date(selectedSOS.resolvedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        )}

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Response Duration</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {selectedSOS.respondedAt ?
                                                    `${Math.round((new Date(selectedSOS.respondedAt) - new Date(selectedSOS.createdAt)) / 1000 / 60)} minutes` :
                                                    'Not responded yet'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Citizen Information */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Citizen Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Name</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.name}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Gender</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.gender}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Email</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.email}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Phone</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.phone}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">City</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.citizen?.city}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Registration Date</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {new Date(selectedSOS.citizen?.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Location Information */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Location Information</h3>
                                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Address</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedSOS.location?.address}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Coordinates</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {selectedSOS.location?.coordinates?.lat}, {selectedSOS.location?.coordinates?.lng}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Assigned Responders */}
                            {selectedSOS.assignedRescueTeam && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Assigned Responder</h3>
                                    <div className="mt-4">
                                        <div className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                                                    {selectedSOS.assignedRescueTeam.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900">{selectedSOS.assignedRescueTeam.name}</p>
                                                    <p className="text-sm text-slate-500">{selectedSOS.assignedRescueTeam.role}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm text-slate-600">📞 {selectedSOS.assignedRescueTeam.phone}</p>
                                                <p className="text-sm text-slate-600">📧 {selectedSOS.assignedRescueTeam.email}</p>
                                                <p className="text-sm text-slate-600">🏙 {selectedSOS.assignedRescueTeam.city}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Resolution Information */}
                            {selectedSOS.status === 'Resolved' && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Resolution Information</h3>
                                    <div className="mt-4 space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolution Notes</label>
                                            <p className="text-slate-700 mt-2 leading-relaxed">
                                                {selectedSOS.notes && selectedSOS.notes.length > 0 ?
                                                    selectedSOS.notes[selectedSOS.notes.length - 1].note :
                                                    'No resolution notes provided'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-6 rounded-b-2xl">
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setDetailsModalOpen(false)}
                                    className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WomenSOSDashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Filter, MapPin, Flag, Search, UserPlus, CheckCircle, Clock, AlertTriangle, X, Shield, Phone, Mail, Building2, Calendar, Wifi, WifiOff, FileText, RefreshCw, Layers, ArrowRight } from 'lucide-react';

const ComplaintMonitoring = () => {
    const [complaints, setComplaints] = useState([]);
    const [officers, setOfficers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);
    const [selectedComplaintDetails, setSelectedComplaintDetails] = useState(null);
    const [assignmentData, setAssignmentData] = useState({ officerId: '', departmentId: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const [complaintsRes, officersRes, deptsRes] = await Promise.all([
                axios.get('/api/admin/complaints', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/users/role/Officer', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/departments', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            setComplaints(complaintsRes.data);
            setOfficers(officersRes.data);
            setDepartments(deptsRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    const fetchComplaintDetails = async (complaintId) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get(`/api/complaints/${complaintId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSelectedComplaintDetails(response.data);
            setDetailsModalOpen(true);
        } catch (error) {
            console.error('Error fetching complaint details:', error);
        }
    };

    const handleAssign = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            await axios.put(`/api/complaints/${selectedComplaint._id}/assign`, {
                officerId: assignmentData.officerId,
                departmentId: assignmentData.departmentId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setAssignmentModalOpen(false);
            fetchData(); // Refresh data
        } catch (error) {
            console.error('Error assigning complaint:', error);
            alert('Failed to assign complaint');
        }
    };

    const filteredComplaints = complaints.filter(c => {
        const matchesFilter = filter === 'All' || c.status === filter ||
            (filter === 'Unassigned' && !c.assignedOfficer) ||
            (filter === 'Critical' && c.priority === 'Critical');
        const matchesSearch = c.title?.toLowerCase().includes(search.toLowerCase()) ||
            c._id.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Resolved': return 'text-green-600 bg-green-50 border-green-100';
            case 'Rejected': return 'text-red-600 bg-red-50 border-red-100';
            case 'Pending': return 'text-yellow-600 bg-yellow-50 border-yellow-100';
            default: return 'text-blue-600 bg-blue-50 border-blue-100';
        }
    };

    // Status counts from real data
    const totalCount = complaints.length;
    const pendingCount = complaints.filter(c => c.status === 'Pending').length;
    const inProgressCount = complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length;
    const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
    const criticalCount = complaints.filter(c => c.priority === 'Critical').length;
    const unassignedCount = complaints.filter(c => !c.assignedOfficer).length;

    const countCards = [
        { label: 'Total', value: totalCount, filter: 'All', gradient: 'from-indigo-500 to-violet-600', icon: Layers },
        { label: 'Pending', value: pendingCount, filter: 'Pending', gradient: 'from-amber-500 to-orange-600', icon: Clock },
        { label: 'In Progress', value: inProgressCount, filter: 'In Progress', gradient: 'from-blue-500 to-indigo-600', icon: RefreshCw },
        { label: 'Resolved', value: resolvedCount, filter: 'Resolved', gradient: 'from-emerald-500 to-teal-600', icon: CheckCircle },
        { label: 'Critical', value: criticalCount, filter: 'Critical', gradient: 'from-red-500 to-rose-600', icon: AlertTriangle },
    ];

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Complaint Monitoring</h1>
                    <p className="text-slate-500 mt-1 text-sm">Track issues, assign officers, and manage resolutions.</p>
                </div>
                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all"
                >
                    <RefreshCw size={16} /> Refresh Data
                </button>
            </header>

            {/* Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {countCards.map(({ label, value, filter: f, gradient, icon: Icon }) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`relative overflow-hidden rounded-2xl p-4 text-white shadow-md text-left transition-all
                            bg-gradient-to-br ${gradient}
                            ${filter === f ? 'ring-4 ring-white/50 scale-105' : 'opacity-85 hover:opacity-100 hover:scale-102'}`}
                    >
                        <div className="absolute -right-3 -top-3 w-16 h-16 rounded-full bg-white/10" />
                        <div className="relative z-10">
                            <div className="p-2 bg-white/20 rounded-xl w-fit mb-2">
                                <Icon size={18} />
                            </div>
                            <p className="text-3xl font-black tracking-tight">
                                {loading ? <span className="opacity-40">—</span> : value}
                            </p>
                            <p className="text-xs font-bold mt-0.5 text-white/90">{label}</p>
                        </div>
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                        {['All', 'Pending', 'In Progress', 'Resolved', 'Unassigned', 'Critical'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${filter === f
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full sm:w-64">
                        <input
                            type="text"
                            placeholder="Search complaints..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-4 pl-6 font-semibold text-slate-500 text-xs uppercase tracking-wider">ID & Date</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Issue & Location</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Department</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Assigned To</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-500">Loading complaints...</td></tr>
                            ) : filteredComplaints.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-500">No complaints found.</td></tr>
                            ) : (
                                filteredComplaints.map((item) => (
                                    <tr key={item._id} className="group hover:bg-slate-50 transition-colors">
                                        <td className="p-4 pl-6">
                                            <span className="font-mono text-xs font-bold text-slate-500 block">#{item._id.slice(-6).toUpperCase()}</span>
                                            <span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                                        </td>
                                        <td className="p-4">
                                            <p className="font-bold text-slate-900 text-sm line-clamp-1">{item.title}</p>
                                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                                                <MapPin size={12} /> <span className="line-clamp-1">{item.location?.address || 'No address'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm font-medium text-slate-700">
                                            {item.department?.name || 'Unassigned'}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusColor(item.status)}`}>
                                                {item.status}
                                            </span>
                                            {item.priority === 'Critical' && (
                                                <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold uppercase rounded">Critical</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-sm">
                                            {item.assignedOfficer ? (
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                                            {item.assignedOfficer.name[0]}
                                                        </div>
                                                        <span className="text-slate-700 font-medium">{item.assignedOfficer.name}</span>
                                                        {item.assignedOfficer.isAvailable && (
                                                            <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" title="Online"></span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-400 mt-0.5 ml-8">
                                                        {item.assignedOfficer.department?.name || '—'}
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 italic text-xs">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right pr-6 flex justify-end items-center gap-2">
                                            {item.citizenFeedback && (
                                                <div className="group relative">
                                                    <span className="cursor-help px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] font-bold rounded">
                                                        ★ {item.citizenFeedback.rating}
                                                    </span>
                                                    <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                        "{item.citizenFeedback.comment}"
                                                    </div>
                                                </div>
                                            )}

                                            {item.status !== 'Resolved' && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedComplaint(item);
                                                        setAssignmentData({
                                                            officerId: item.assignedOfficer?._id || '',
                                                            departmentId: item.department?._id || ''
                                                        });
                                                        setAssignmentModalOpen(true);
                                                    }}
                                                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors"
                                                >
                                                    {item.assignedOfficer ? 'Reassign' : 'Assign'}
                                                </button>
                                            )}
                                            <button
                                                onClick={() => fetchComplaintDetails(item._id)}
                                                className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors"
                                                title="View Full Details"
                                            >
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

            {/* Assignment Modal */}
            {assignmentModalOpen && selectedComplaint && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Assign Complaint</h2>
                        <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="font-bold text-sm text-slate-800">{selectedComplaint.title}</p>
                            <p className="text-xs text-slate-500 mt-1">#{selectedComplaint._id}</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Department</label>
                                <select
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm"
                                    value={assignmentData.departmentId}
                                    onChange={(e) => setAssignmentData({ ...assignmentData, departmentId: e.target.value })}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(d => (
                                        <option key={d._id} value={d._id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Officer</label>
                                <select
                                    className="w-full p-2 border border-slate-300 rounded-lg text-sm"
                                    value={assignmentData.officerId}
                                    onChange={(e) => setAssignmentData({ ...assignmentData, officerId: e.target.value })}
                                >
                                    <option value="">Select Officer</option>
                                    {officers
                                        .filter(o => !assignmentData.departmentId || o.department?._id === assignmentData.departmentId)
                                        .map(o => (
                                            <option key={o._id} value={o._id}>{o.name} ({o.department?.name})</option>
                                        ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setAssignmentModalOpen(false)}
                                className="flex-1 py-2 border border-slate-300 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAssign}
                                className="flex-1 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
                            >
                                Assign Officer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Complaint Details Modal */}
            {detailsModalOpen && selectedComplaintDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 rounded-t-2xl">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900">Complaint Details</h2>
                                    <p className="text-slate-500 mt-1">ID: #{selectedComplaintDetails._id.slice(-6).toUpperCase()}</p>
                                </div>
                                <button
                                    onClick={() => setDetailsModalOpen(false)}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <X size={20} className="text-slate-600" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 space-y-6">
                            {/* Basic Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Basic Information</h3>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Title</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.title}</p>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Category</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.category}</p>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</label>
                                            <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold mt-1 ${selectedComplaintDetails.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                                                selectedComplaintDetails.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                                                    selectedComplaintDetails.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-green-100 text-green-700'
                                                }`}>
                                                {selectedComplaintDetails.priority}
                                            </span>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status</label>
                                            <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold mt-1 ${getStatusColor(selectedComplaintDetails.status)}`}>
                                                {selectedComplaintDetails.status}
                                            </span>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Location</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.location?.address || 'No address provided'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Timeline</h3>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Registered On</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {new Date(selectedComplaintDetails.createdAt).toLocaleString()}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Last Updated</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {new Date(selectedComplaintDetails.updatedAt).toLocaleString()}
                                            </p>
                                        </div>

                                        {selectedComplaintDetails.resolvedAt && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolved On</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {new Date(selectedComplaintDetails.resolvedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        )}

                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Time to Resolve</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {selectedComplaintDetails.resolvedAt ?
                                                    `${Math.round((new Date(selectedComplaintDetails.resolvedAt) - new Date(selectedComplaintDetails.createdAt)) / (1000 * 60 * 60 * 24))} days` :
                                                    'Not resolved yet'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Description</h3>
                                <p className="text-slate-700 mt-3 leading-relaxed">{selectedComplaintDetails.description}</p>
                            </div>

                            {/* Citizen Information */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Citizen Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Name</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.citizen?.name}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Email</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.citizen?.email}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Phone</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.citizen?.phone}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">City</label>
                                            <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.citizen?.city}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Registration Date</label>
                                            <p className="font-semibold text-slate-900 mt-1">
                                                {new Date(selectedComplaintDetails.citizen?.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Officer Information */}
                            {selectedComplaintDetails.assignedOfficer && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2 flex items-center gap-2">
                                        <Shield size={18} className="text-indigo-600" />
                                        Assigned Officer
                                    </h3>
                                    <div className="mt-4 border border-indigo-100 rounded-xl overflow-hidden">
                                        {/* Officer Profile Header */}
                                        <div className="bg-indigo-50 p-4 flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl font-bold flex-shrink-0">
                                                {selectedComplaintDetails.assignedOfficer.name?.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-bold text-slate-900 text-lg">{selectedComplaintDetails.assignedOfficer.name}</h4>
                                                    {selectedComplaintDetails.assignedOfficer.isAvailable ? (
                                                        <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                                                            <Wifi size={10} /> Online
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
                                                            <WifiOff size={10} /> Offline
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-slate-500 font-medium">
                                                    {selectedComplaintDetails.assignedOfficer.department?.name || selectedComplaintDetails.department?.name || 'No Department'}
                                                </p>
                                            </div>
                                        </div>
                                        {/* Officer Details Grid */}
                                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-slate-100 rounded-lg">
                                                    <Mail size={14} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Email</p>
                                                    <p className="font-semibold text-slate-900 text-sm mt-0.5">{selectedComplaintDetails.assignedOfficer.email || '—'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-slate-100 rounded-lg">
                                                    <Phone size={14} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Phone</p>
                                                    <p className="font-semibold text-slate-900 text-sm mt-0.5">{selectedComplaintDetails.assignedOfficer.phone || '—'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-slate-100 rounded-lg">
                                                    <MapPin size={14} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">City</p>
                                                    <p className="font-semibold text-slate-900 text-sm mt-0.5">{selectedComplaintDetails.assignedOfficer.city || '—'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-slate-100 rounded-lg">
                                                    <Building2 size={14} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Department</p>
                                                    <p className="font-semibold text-slate-900 text-sm mt-0.5">
                                                        {selectedComplaintDetails.assignedOfficer.department?.name || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-slate-100 rounded-lg">
                                                    <Calendar size={14} className="text-slate-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Joined On</p>
                                                    <p className="font-semibold text-slate-900 text-sm mt-0.5">
                                                        {selectedComplaintDetails.assignedOfficer.createdAt
                                                            ? new Date(selectedComplaintDetails.assignedOfficer.createdAt).toLocaleDateString()
                                                            : '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Solved By highlight for resolved complaints */}
                                    {selectedComplaintDetails.status === 'Resolved' && (
                                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                                            <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                                            <p className="text-sm font-semibold text-green-800">
                                                This complaint was resolved by <span className="text-green-900">{selectedComplaintDetails.assignedOfficer.name}</span>
                                                {selectedComplaintDetails.resolvedAt && (
                                                    <span className="font-normal text-green-700"> on {new Date(selectedComplaintDetails.resolvedAt).toLocaleString()}</span>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Department Information */}
                            {selectedComplaintDetails.department && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Department Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                        <div className="space-y-3">
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Department Name</label>
                                                <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.department.name}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Description</label>
                                                <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.department.description}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">City</label>
                                                <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.department.city}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Created Date</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {new Date(selectedComplaintDetails.department.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Progress and Updates */}
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2 flex items-center gap-2">
                                    <Clock size={18} className="text-indigo-600" />
                                    Progress & Updates
                                </h3>
                                <div className="mt-4 space-y-3">
                                    {selectedComplaintDetails.statusHistory && selectedComplaintDetails.statusHistory.length > 0 ? (
                                        <div className="relative">
                                            {/* Timeline line */}
                                            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200"></div>
                                            <div className="space-y-4">
                                                {[...selectedComplaintDetails.statusHistory].reverse().map((entry, index) => {
                                                    const statusColors = {
                                                        'Resolved': 'bg-green-100 text-green-700 border-green-200',
                                                        'Rejected': 'bg-red-100 text-red-700 border-red-200',
                                                        'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
                                                        'Assigned': 'bg-indigo-100 text-indigo-700 border-indigo-200',
                                                        'Transferred': 'bg-orange-100 text-orange-700 border-orange-200',
                                                        'Pending': 'bg-yellow-100 text-yellow-700 border-yellow-200',
                                                    };
                                                    const dotColors = {
                                                        'Resolved': 'bg-green-500',
                                                        'Rejected': 'bg-red-500',
                                                        'In Progress': 'bg-blue-500',
                                                        'Assigned': 'bg-indigo-500',
                                                        'Transferred': 'bg-orange-500',
                                                        'Pending': 'bg-yellow-500',
                                                    };
                                                    return (
                                                        <div key={index} className="flex items-start gap-4 pl-0">
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${dotColors[entry.status] || 'bg-slate-400'}`}>
                                                                <div className="w-2 h-2 rounded-full bg-white"></div>
                                                            </div>
                                                            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3">
                                                                <div className="flex items-center justify-between flex-wrap gap-2">
                                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${statusColors[entry.status] || 'bg-slate-100 text-slate-700'}`}>
                                                                        {entry.status}
                                                                    </span>
                                                                    <span className="text-xs text-slate-400">
                                                                        {new Date(entry.timestamp).toLocaleString()}
                                                                    </span>
                                                                </div>
                                                                {entry.note && (
                                                                    <p className="text-slate-700 text-sm mt-2">{entry.note}</p>
                                                                )}
                                                                {entry.changedByName && (
                                                                    <p className="text-xs text-slate-400 mt-1">By: <span className="font-medium text-slate-600">{entry.changedByName}</span></p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                            <Clock size={18} className="text-slate-400" />
                                            <p className="text-slate-500 text-sm">No status updates yet. Updates will appear here as the complaint progresses.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Resolution Information */}
                            {selectedComplaintDetails.status === 'Resolved' && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2 flex items-center gap-2">
                                        <CheckCircle size={18} className="text-green-600" />
                                        Resolution Details
                                    </h3>
                                    <div className="mt-4 space-y-4">
                                        {selectedComplaintDetails.resolutionNotes ? (
                                            <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                                                <label className="text-xs font-medium text-green-700 uppercase tracking-wider">Resolution Notes</label>
                                                <p className="text-slate-800 mt-2 leading-relaxed">{selectedComplaintDetails.resolutionNotes}</p>
                                            </div>
                                        ) : (
                                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolution Notes</label>
                                                <p className="text-slate-400 italic mt-1 text-sm">Officer did not provide resolution notes.</p>
                                            </div>
                                        )}

                                        {selectedComplaintDetails.citizenFeedback && selectedComplaintDetails.citizenFeedback.rating && (
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Citizen Feedback</label>
                                                <div className="mt-2 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="font-semibold text-slate-900">Rating:</span>
                                                        <div className="flex">
                                                            {[...Array(5)].map((_, i) => (
                                                                <span key={i} className={`text-lg ${i < selectedComplaintDetails.citizenFeedback.rating ? 'text-yellow-500' : 'text-gray-300'}`}>
                                                                    ★
                                                                </span>
                                                            ))}
                                                        </div>
                                                        <span className="text-sm text-slate-600 font-bold">{selectedComplaintDetails.citizenFeedback.rating}/5</span>
                                                    </div>
                                                    {selectedComplaintDetails.citizenFeedback.comment && (
                                                        <p className="text-slate-700">{selectedComplaintDetails.citizenFeedback.comment}</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Transfer Information */}
                            {selectedComplaintDetails.transferredTo && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2 flex items-center gap-2">
                                        <Flag size={18} className="text-orange-500" />
                                        Transfer Information
                                    </h3>
                                    <div className="mt-4 space-y-4">
                                        {/* Officer who transferred */}
                                        {selectedComplaintDetails.transferredBy && (
                                            <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                                                <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-3">Transferred By (Officer)</p>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                                                        {selectedComplaintDetails.transferredBy.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900">{selectedComplaintDetails.transferredBy.name || '—'}</p>
                                                        <p className="text-sm text-slate-500">{selectedComplaintDetails.transferredBy.email || '—'}</p>
                                                        {selectedComplaintDetails.transferredBy.phone && (
                                                            <p className="text-sm text-slate-500">{selectedComplaintDetails.transferredBy.phone}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Department transferred to */}
                                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                                            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-3">Transferred To (Department)</p>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0">
                                                    <Building2 size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900">
                                                        {selectedComplaintDetails.transferredTo?.name || '—'}
                                                    </p>
                                                    {selectedComplaintDetails.transferredTo?.city && (
                                                        <p className="text-sm text-slate-500">{selectedComplaintDetails.transferredTo.city}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Transfer meta */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Transfer Date</label>
                                                <p className="font-semibold text-slate-900 mt-1">
                                                    {selectedComplaintDetails.transferredAt
                                                        ? new Date(selectedComplaintDetails.transferredAt).toLocaleString()
                                                        : '—'}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Reason</label>
                                                <p className="font-semibold text-slate-900 mt-1">{selectedComplaintDetails.transferReason || '—'}</p>
                                            </div>
                                        </div>

                                        {selectedComplaintDetails.transferMessage && (
                                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Transfer Message</label>
                                                <p className="text-slate-700 mt-2 leading-relaxed italic">"{selectedComplaintDetails.transferMessage}"</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Attachments */}
                            {selectedComplaintDetails.attachments && selectedComplaintDetails.attachments.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg border-b border-slate-200 pb-2">Attachments</h3>
                                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {selectedComplaintDetails.attachments.map((attachment, index) => (
                                            <div key={index} className="border border-slate-200 rounded-lg overflow-hidden">
                                                <img
                                                    src={attachment}
                                                    alt={`Attachment ${index + 1}`}
                                                    className="w-full h-32 object-cover"
                                                />
                                                <div className="p-2">
                                                    <a
                                                        href={attachment}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                                                    >
                                                        View Full Size
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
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

export default ComplaintMonitoring;

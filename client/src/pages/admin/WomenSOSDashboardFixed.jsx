// QUICK FIX FOR WOMEN SOS DISPLAY ISSUE
// ====================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Users, AlertTriangle, CheckCircle, Activity } from 'lucide-react';

const WomenSOSDashboardFixed = () => {
    const [womenSOSAlerts, setWomenSOSAlerts] = useState([]);
    const [womenStaff, setWomenStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedSOS, setSelectedSOS] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);
    const [debugInfo, setDebugInfo] = useState({});

    useEffect(() => {
        fetchWomenSOSData();
    }, []);

    const fetchWomenSOSData = async () => {
        try {
            console.log('🚀 Starting Women SOS data fetch...');
            
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                console.error('❌ No authentication token found');
                setLoading(false);
                return;
            }

            console.log('✅ Token found, making API calls...');

            // Fetch all SOS alerts and rescue team members
            const [sosResponse, staffResponse] = await Promise.all([
                axios.get('/api/sos', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('❌ Error fetching SOS:', err.response?.status, err.response?.data);
                    return { data: [] };
                }),
                axios.get('/api/admin/users/role/RescueTeam', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('❌ Error fetching staff:', err.response?.status, err.response?.data);
                    return { data: [] };
                })
            ]);

            console.log('📊 Raw SOS Response:', sosResponse.data);
            console.log('👮 Raw Staff Response:', staffResponse.data);

            // Filter SOS alerts for women-related emergencies
            const womenRelatedSOS = (sosResponse.data || []).filter(sos => {
                const isWomenEmergency = 
                    sos.emergencyType === 'Women Safety' ||
                    sos.emergencyType === 'Harassment' ||
                    sos.emergencyType === 'Domestic Violence' ||
                    sos.emergencyType === 'Crime' && (
                        sos.description?.toLowerCase().includes('women') ||
                        sos.description?.toLowerCase().includes('female') ||
                        sos.description?.toLowerCase().includes('girl') ||
                        sos.description?.toLowerCase().includes('harass') ||
                        sos.description?.toLowerCase().includes('assault')
                    ) ||
                    sos.citizen?.gender === 'Female';
                
                console.log(`🔍 SOS Filter: ${sos.emergencyType} - ${sos.citizen?.name} (${sos.citizen?.gender}) - Women: ${isWomenEmergency}`);
                return isWomenEmergency;
            });

            // Filter women staff
            const womenStaffMembers = (staffResponse.data || []).filter(staff => {
                const isFemale = staff.gender === 'Female';
                console.log(`👮 Staff Filter: ${staff.name} (${staff.gender}) - Female: ${isFemale}`);
                return isFemale;
            });

            console.log('📈 Final Results:');
            console.log(`👩 Women SOS: ${womenRelatedSOS.length}`);
            console.log(`👩‍♀️ Women Staff: ${womenStaffMembers.length}`);

            // Set debug info
            setDebugInfo({
                totalSOS: sosResponse.data?.length || 0,
                womenSOS: womenRelatedSOS.length,
                totalStaff: staffResponse.data?.length || 0,
                femaleStaff: womenStaffMembers.length
            });

            setWomenSOSAlerts(womenRelatedSOS);
            setWomenStaff(womenStaffMembers);
            setLoading(false);
            
            console.log('✅ Women SOS data fetch completed successfully');
        } catch (error) {
            console.error('❌ Critical error:', error);
            setWomenSOSAlerts([]);
            setWomenStaff([]);
            setLoading(false);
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

    // Simple filtering without complex logic
    const filteredSOSAlerts = womenSOSAlerts.filter(sos => {
        if (filter !== 'All' && sos.status !== filter) return false;
        if (search && !sos.description?.toLowerCase().includes(search.toLowerCase()) && 
            !sos.citizen?.name?.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const activeSOSCount = womenSOSAlerts.filter(sos => sos.status === 'Active').length;
    const assignedSOSCount = womenSOSAlerts.filter(sos => sos.status === 'Assigned').length;
    const resolvedTodayCount = womenSOSAlerts.filter(sos => 
        sos.status === 'Resolved' && 
        new Date(sos.resolvedAt).toDateString() === new Date().toDateString()
    ).length;

    return (
        <div className="space-y-6">
            {/* Debug Info */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-bold text-yellow-800 mb-2">🔍 Debug Information</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <span className="font-medium">Total SOS:</span> {debugInfo.totalSOS || 0}
                    </div>
                    <div>
                        <span className="font-medium">Women SOS:</span> {debugInfo.womenSOS || 0}
                    </div>
                    <div>
                        <span className="font-medium">Total Staff:</span> {debugInfo.totalStaff || 0}
                    </div>
                    <div>
                        <span className="font-medium">Female Staff:</span> {debugInfo.femaleStaff || 0}
                    </div>
                </div>
            </div>

            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Women SOS Dashboard</h1>
                    <p className="text-slate-600 mt-1">Monitor women's safety emergencies and female responders</p>
                </div>
            </header>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Active SOS</p>
                            <h3 className="text-3xl font-bold text-red-600 mt-2">{activeSOSCount}</h3>
                            <p className="text-red-700 text-xs mt-1 font-bold">Requires Immediate Action</p>
                        </div>
                        <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                            <AlertTriangle size={24} />
                        </div>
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
                            <p className="text-green-700 text-xs mt-1 font-bold">Cases Closed Today</p>
                        </div>
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* SOS Alerts Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900">Women's Safety Alerts</h2>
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
                                    <tr key={sos._id} className="group hover:bg-slate-50 transition-colors">
                                        <td className="p-4 pl-6">
                                            <div>
                                                <div className="font-medium text-slate-900">#{sos._id?.slice(-6)}</div>
                                                <div className="text-xs text-slate-500">{new Date(sos.createdAt).toLocaleString()}</div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-xs">
                                                    {sos.citizen?.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-slate-900">{sos.citizen?.name || 'Unknown'}</div>
                                                    <div className="text-xs text-slate-500">{sos.citizen?.phone || 'No phone'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium text-slate-900">{sos.emergencyType}</div>
                                            <div className="text-xs text-slate-500 mt-1 line-clamp-2">{sos.description}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="text-sm text-slate-900">{sos.location?.address || 'No address'}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(sos.priority)}`}>
                                                {sos.priority}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(sos.status)}`}>
                                                {sos.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <button
                                                onClick={() => {
                                                    setSelectedSOS(sos);
                                                    setDetailsModalOpen(true);
                                                }}
                                                className="text-pink-600 hover:text-pink-700 font-medium text-sm"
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

            {/* Refresh Button */}
            <div className="flex justify-center">
                <button
                    onClick={fetchWomenSOSData}
                    className="px-6 py-3 bg-pink-600 text-white rounded-xl hover:bg-pink-700 font-medium"
                >
                    🔄 Refresh Data
                </button>
            </div>
        </div>
    );
};

export default WomenSOSDashboardFixed;

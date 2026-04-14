
import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, FileText, CheckCircle, Clock, MapPin, Search, Activity, ArrowRight } from 'lucide-react';
import MapPlaceholder from '../../components/MapPlaceholder';
import { Link } from 'react-router-dom';
import axios from 'axios';

const OfficerDashboardHome = () => {
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        active: 0,
        resolved: 0
    });
    const [sosStats, setSosStats] = useState({
        total: 0,
        active: 0,
        resolved: 0,
        falseAlarms: 0,
        avgResponseTime: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [user, setUser] = useState({ name: 'Officer', role: 'Officer', departmentName: 'Loading...', departmentId: '' });
    const [loading, setLoading] = useState(true);
    const [departments, setDepartments] = useState([
        { _id: '1', name: 'Police Department' },
        { _id: '2', name: 'Fire Department' },
        { _id: '3', name: 'Medical Department' },
        { _id: '4', name: 'Water Works' },
        { _id: '5', name: 'Electricity Department' }
    ]);

    useEffect(() => {
        fetchDashboardStats();
        fetchDepartments();
    }, []);

    useEffect(() => {
        // Update department name when departments are loaded
        if (departments.length > 0 && user.departmentId) {
            const department = departments.find(dept => dept._id === user.departmentId);
            if (department && !user.departmentName) {
                setUser(prev => ({ ...prev, departmentName: department.name }));
            }
        }
    }, [departments, user.departmentId]);

    const fetchDepartments = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            console.log('=== FETCHING DEPARTMENTS ===');
            console.log('User info:', userInfo);
            console.log('Token exists:', !!token);

            if (!token) {
                console.error('No token found in localStorage');
                return;
            }

            console.log('Making request to /api/complaints/departments...');
            
            const response = await axios.get('/api/complaints/departments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Departments API Response:', response.data);
            console.log('Response type:', typeof response.data);
            console.log('Is array:', Array.isArray(response.data));
            
            if (Array.isArray(response.data)) {
                console.log('Setting departments:', response.data.length, 'items');
                setDepartments(response.data);
            } else {
                console.log('Response is not an array, converting...');
                setDepartments([response.data]);
            }
        } catch (error) {
            console.error('=== DEPARTMENTS FETCH ERROR ===');
            console.error('Error:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            
            // Fallback departments if API fails
            console.log('Using fallback departments...');
            const fallbackDepts = [
                { _id: '1', name: 'Police Department' },
                { _id: '2', name: 'Fire Department' },
                { _id: '3', name: 'Medical Department' },
                { _id: '4', name: 'Water Works' },
                { _id: '5', name: 'Electricity Department' }
            ];
            console.log('Setting fallback departments:', fallbackDepts);
            setDepartments(fallbackDepts);
        }
    };

    const fetchDashboardStats = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            // Set basic user info from local storage first (fallback)
            if (userInfo) {
                setUser({
                    name: userInfo.name || 'Officer',
                    role: userInfo.role || 'Officer',
                    departmentName: userInfo.departmentName || 'Officer',
                    departmentId: userInfo.department || ''
                });
            }

            // Fetch both complaint and SOS stats in parallel
            const [complaintResponse, sosResponse] = await Promise.all([
                axios.get('/api/complaints/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('/api/sos/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('SOS Stats Error:', err);
                    return { data: { stats: { total: 0, active: 0, resolved: 0, falseAlarms: 0, avgResponseTime: 0 } } };
                })
            ]);

            console.log('Complaint Response:', complaintResponse.data);
            console.log('SOS Response:', sosResponse.data);

            if (complaintResponse.data) {
                setStats(complaintResponse.data.stats);
                setRecentActivity(complaintResponse.data.recentActivity || []);
                if (complaintResponse.data.user) {
                    setUser(prev => ({ 
                        ...prev, 
                        ...complaintResponse.data.user,
                        departmentName: complaintResponse.data.user.departmentName || prev.departmentName
                    }));
                }
            }

            if (sosResponse.data) {
                setSosStats(sosResponse.data.stats);
            }
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
    }
    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Hello, {user.name} 👋</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-slate-500">Department:</span>
                        {departments.length > 0 ? (
                            <select 
                                value={user.departmentId || ''} 
                                onChange={(e) => {
                                    const selectedDept = departments.find(d => d._id === e.target.value);
                                    if (selectedDept) {
                                        setUser(prev => ({ 
                                            ...prev, 
                                            departmentId: selectedDept._id,
                                            departmentName: selectedDept.name 
                                        }));
                                    }
                                }}
                                className="font-semibold text-slate-700 bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none transition-colors cursor-pointer"
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept._id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <span className="font-semibold text-slate-700">{user.departmentName || user.role}</span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold border border-green-200 flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        LIVE
                    </span>
                    <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50">
                        <Search size={20} />
                    </button>
                </div>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Total Complaints</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</h3>
                        <div className="text-green-600 text-xs mt-1 flex items-center font-medium">
                            <span className="bg-green-100 p-0.5 rounded mr-1">↑</span>
                            All Time
                        </div>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FileText size={24} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <Activity size={24} className="text-blue-600" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">In Progress</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.active}</h3>
                        <p className="text-xs text-slate-400 mt-1">Working on it</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex items-start gap-4">
                    <div className="p-2 bg-red-50 rounded-lg">
                        <Clock size={24} className="text-red-600" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Pending</p>
                        <h3 className="text-3xl font-bold text-red-600 mt-2">{stats.pending}</h3>
                        <p className="text-xs text-slate-400 mt-1">New complaints</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
                    <div>
                        <p className="text-slate-500 text-sm font-medium">Resolved</p>
                        <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.resolved}</h3>
                        <p className="text-green-600 text-xs mt-1">Completed</p>
                    </div>
                    <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                        <CheckCircle size={24} />
                    </div>
                </div>
            </div>

            {/* SOS Statistics */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <AlertTriangle className="text-red-600" size={20} />
                    SOS Emergency Statistics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="text-center p-4 bg-red-50 rounded-xl border border-red-100">
                        <h4 className="text-2xl font-bold text-red-600">{sosStats.total}</h4>
                        <p className="text-sm text-slate-600 mt-1">Total SOS</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-xl border border-orange-100">
                        <h4 className="text-2xl font-bold text-orange-600">{sosStats.active}</h4>
                        <p className="text-sm text-slate-600 mt-1">Active</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl border border-green-100">
                        <h4 className="text-2xl font-bold text-green-600">{sosStats.resolved}</h4>
                        <p className="text-sm text-slate-600 mt-1">Resolved</p>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <h4 className="text-2xl font-bold text-slate-600">{sosStats.falseAlarms}</h4>
                        <p className="text-sm text-slate-600 mt-1">False Alarms</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-100">
                        <h4 className="text-2xl font-bold text-blue-600">{sosStats.avgResponseTime}</h4>
                        <p className="text-sm text-slate-600 mt-1">Avg Response (min)</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Map Section */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-900">Live Incident Map</h3>
                        <div className="flex gap-2">
                            <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                                <span className="w-2 h-2 rounded-full bg-red-500"></span> SOS
                            </span>
                            <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span> Complaint
                            </span>
                        </div>
                    </div>
                    <div className="rounded-xl overflow-hidden border border-slate-100 h-96 relative">
                        <MapPlaceholder />
                    </div>
                </div>

                {/* Priority Actions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-[500px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-slate-900">Recent Activity</h3>
                        <Link to="/officer/complaints" className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors">
                            View All
                        </Link>
                    </div>
                    <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {recentActivity.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <FileText size={32} className="mb-2 opacity-50" />
                                <p className="text-sm">No recent activity</p>
                            </div>
                        ) : (
                            recentActivity.map((item, i) => (
                                <Link
                                    to="/officer/complaints"
                                    key={i}
                                    className={`block p-4 rounded-xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group ${
                                        item.transferredTo ? 'bg-orange-50/50 border-orange-100 hover:border-orange-200' :
                                        item.priority === 'Critical' ? 'bg-red-50/50 border-red-100 hover:border-red-200' : 
                                        'bg-white border-slate-100 hover:border-blue-200'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        {item.transferredTo ? (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide bg-orange-100 text-orange-700 flex items-center gap-1">
                                                <ArrowRight size={10} />
                                                Transferred
                                            </span>
                                        ) : (
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                                                item.priority === 'Critical' || item.priority === 'High' ? 'bg-red-100 text-red-700' :
                                                item.priority === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                                            }`}>
                                                {item.priority}
                                            </span>
                                        )}
                                        <span className="text-[10px] font-medium text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-sm mt-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                        {item.title || item.category}
                                    </h4>
                                    {item.transferredTo && (
                                        <p className="text-xs text-orange-600 mt-1 font-medium">
                                            Transferred to new department
                                        </p>
                                    )}
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                                        <MapPin size={12} className="shrink-0 text-slate-400 group-hover:text-blue-500" />
                                        <span className="truncate max-w-[200px]">{item.location?.address || 'Location not available'}</span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OfficerDashboardHome;

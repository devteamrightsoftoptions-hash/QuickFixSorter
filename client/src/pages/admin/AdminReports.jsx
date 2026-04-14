import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Search, FileText, Filter, Calendar, ShieldAlert, FileWarning, RefreshCw, Loader2 } from 'lucide-react';

const AdminReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [timeFilter, setTimeFilter] = useState('All Time');
    const [typeFilter, setTypeFilter] = useState('All');
    const [isExporting, setIsExporting] = useState(false);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            if (!token) return;

            const config = { headers: { Authorization: `Bearer ${token}` } };
            
            // Concurrently fetch both SOS and Complaints
            const [sosRes, compRes] = await Promise.all([
                axios.get('/api/sos', config).catch(() => ({ data: [] })),
                axios.get('/api/complaints', config).catch(() => ({ data: [] }))
            ]);

            const sosData = Array.isArray(sosRes.data) ? sosRes.data : (sosRes.data?.data || []);
            const compData = Array.isArray(compRes.data) ? compRes.data : (compRes.data?.data || []);

            // Normalize data into a unified array
            const normalizedSos = sosData.map(item => ({
                id: item._id,
                recordType: 'SOS',
                category: item.emergencyType || 'Unclassified',
                status: item.status || 'Active',
                date: new Date(item.createdAt),
                location: item.location?.address || 'GPS Coordinates',
                reporter: item.callerName || item.citizen?.name || 'Anonymous',
                phone: item.phoneNumber || item.citizen?.phone || '—',
                priority: item.priority || 'Critical'
            }));

            const normalizedComp = compData.map(item => ({
                id: item._id,
                recordType: 'Complaint',
                category: item.category?.name || item.category || 'General',
                status: item.status || 'Pending',
                date: new Date(item.createdAt),
                location: item.location?.address || 'No Location Provided',
                reporter: item.citizen?.name || 'Anonymous',
                phone: item.citizen?.phone || '—',
                priority: 'Standard'
            }));

            const combined = [...normalizedSos, ...normalizedComp].sort((a, b) => b.date - a.date);
            setReports(combined);
        } catch (error) {
            console.error('Error fetching data for reports:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const handleExportCSV = () => {
        setIsExporting(true);
        try {
            const headers = ['Record Type', 'ID', 'Category', 'Priority', 'Status', 'Date', 'Time', 'Location', 'Reporter Name', 'Reporter Phone'];
            const csvRows = [headers.join(',')];

            filteredReports.forEach(r => {
                const type = `"${r.recordType}"`;
                const id = r.id;
                const cat = `"${r.category}"`;
                const prio = `"${r.priority}"`;
                const stat = `"${r.status}"`;
                const d = `"${r.date.toLocaleDateString()}"`;
                const t = `"${r.date.toLocaleTimeString()}"`;
                const loc = `"${r.location.replace(/"/g, '""')}"`;
                const rep = `"${r.reporter}"`;
                const p = `"${r.phone}"`;

                csvRows.push([type, id, cat, prio, stat, d, t, loc, rep, p].join(','));
            });

            const csvString = csvRows.join('\n');
            const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Admin_Unified_Reports_${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Export failed', error);
        } finally {
            setTimeout(() => setIsExporting(false), 800);
        }
    };

    const isDateInFilter = (dateStr) => {
        if (timeFilter === 'All Time') return true;
        
        const d = new Date(dateStr);
        const now = new Date();
        
        if (timeFilter === 'This Week') {
            const weekAgo = new Date();
            weekAgo.setDate(now.getDate() - 7);
            return d >= weekAgo;
        }
        if (timeFilter === 'This Month') {
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }
        if (timeFilter === 'This Year') {
            return d.getFullYear() === now.getFullYear();
        }
        return true;
    };

    const filteredReports = reports.filter(r => {
        // Text Search
        const query = searchTerm.toLowerCase();
        const matchesSearch = 
            r.id.toLowerCase().includes(query) ||
            r.category.toLowerCase().includes(query) ||
            r.status.toLowerCase().includes(query) ||
            r.location.toLowerCase().includes(query) ||
            r.reporter.toLowerCase().includes(query);

        if (!matchesSearch) return false;

        // Type Filter
        if (typeFilter !== 'All' && r.recordType !== typeFilter) return false;

        // Time Filter
        if (!isDateInFilter(r.date)) return false;

        return true;
    });

    const getStatusStyle = (type, status) => {
        if (type === 'SOS') {
            switch(status) {
                case 'Active': return 'bg-rose-50 text-rose-600 border-rose-200';
                case 'Resolved': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
                case 'Assigned': 
                case 'Responding': return 'bg-blue-50 text-blue-600 border-blue-200';
                default: return 'bg-slate-50 text-slate-600 border-slate-200';
            }
        } else {
            switch(status) {
                case 'Open':
                case 'Pending': return 'bg-amber-50 text-amber-600 border-amber-200';
                case 'Resolved': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
                case 'In Progress': return 'bg-indigo-50 text-indigo-600 border-indigo-200';
                case 'Closed': return 'bg-slate-100 text-slate-600 border-slate-200';
                default: return 'bg-slate-50 text-slate-600 border-slate-200';
            }
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-16">
            
            {/* Header */}
            <header className="bg-white p-6 sm:p-8 rounded-[2rem] shadow-sm border border-slate-100">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                            <FileText size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Complete Data Ledger</h1>
                            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Unified Complaints & SOS Database</p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                        <div className="relative flex-1 lg:w-60">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search all records..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                            />
                        </div>
                        
                        <button 
                            onClick={handleExportCSV}
                            disabled={isExporting || filteredReports.length === 0}
                            className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-black shadow-lg shadow-slate-900/20 transition-all disabled:opacity-50"
                        >
                            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                            <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export CSV'}</span>
                            <span className="sm:hidden">Export</span>
                        </button>

                        <button 
                            onClick={fetchAllData}
                            className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all border border-indigo-100"
                            title="Refresh Data"
                        >
                            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                        <Filter size={14} className="text-slate-400" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Type:</span>
                        <select 
                            value={typeFilter} 
                            onChange={e => setTypeFilter(e.target.value)}
                            className="bg-slate-50 border border-slate-200 font-bold text-sm text-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="All">All Records</option>
                            <option value="SOS">SOS Active/Logs</option>
                            <option value="Complaint">Complaints</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Date:</span>
                        <select 
                            value={timeFilter} 
                            onChange={e => setTimeFilter(e.target.value)}
                            className="bg-slate-50 border border-slate-200 font-bold text-sm text-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="All Time">All Time</option>
                            <option value="This Week">Last 7 Days</option>
                            <option value="This Month">This Month</option>
                            <option value="This Year">This Year</option>
                        </select>
                    </div>

                    <div className="ml-auto text-xs font-extrabold px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100 uppercase tracking-widest">
                        Total Showing: {filteredReports.length}
                    </div>
                </div>
            </header>

            {/* Content Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden relative">
                {loading ? (
                    <div className="py-24 text-center">
                        <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Compiling LEDGER...</p>
                    </div>
                ) : filteredReports.length === 0 ? (
                    <div className="py-24 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText size={32} className="text-slate-300" />
                        </div>
                        <h3 className="text-lg font-black text-slate-400 uppercase tracking-widest">No Records Found</h3>
                        <p className="text-slate-400 text-sm font-bold mt-2">Adjust your filters parameters.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-100">
                                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Record</th>
                                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Metadata</th>
                                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Location</th>
                                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Citizen Info</th>
                                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredReports.map((r) => (
                                    <tr key={r.id + r.recordType} className="hover:bg-slate-50 transition-colors group">
                                        
                                        {/* Record Type & Priority */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2.5 rounded-xl flex-shrink-0 ${r.recordType === 'SOS' ? 'bg-rose-50' : 'bg-indigo-50'}`}>
                                                    {r.recordType === 'SOS' 
                                                        ? <ShieldAlert size={18} className="text-rose-600" />
                                                        : <FileWarning size={18} className="text-indigo-600" />
                                                    }
                                                </div>
                                                <div>
                                                    <span className="text-sm font-black text-slate-900 block">{r.recordType}</span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">#{r.id.slice(-6).toUpperCase()}</span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Metadata */}
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-slate-800 text-sm block mb-1">{r.category}</span>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                <span>{r.date.toLocaleDateString()}</span>
                                                <span className="w-1 h-1 bg-slate-300 rounded-full mx-1" />
                                                <span>{r.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </td>

                                        {/* Location */}
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-bold text-slate-600 max-w-[200px] truncate" title={r.location}>
                                                {r.location}
                                            </p>
                                        </td>

                                        {/* Citizen */}
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-black text-slate-800 block">{r.reporter}</span>
                                            <span className="text-xs font-bold text-slate-500">{r.phone}</span>
                                        </td>

                                        {/* Status */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg border ${getStatusStyle(r.recordType, r.status)}`}>
                                                {r.status}
                                            </span>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            
        </div>
    );
};

export default AdminReports;

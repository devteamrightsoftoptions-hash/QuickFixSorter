import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DownloadCloud, Search, ShieldAlert, Loader2, FileText } from 'lucide-react';

const RescueReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            if (!token) return;

            // Using the /api/sos/all endpoint to fetch all historical and active SOS requests
            const response = await axios.get('/api/sos/all', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReports(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = () => {
        setIsExporting(true);
        try {
            // Headers
            const headers = ['ID', 'Date', 'Emergency Type', 'Status', 'Priority', 'Citizen Name', 'Citizen Phone', 'Location'];
            
            // Format rows
            const rows = reports.map(r => [
                r._id,
                new Date(r.createdAt).toLocaleString().replace(/,/g, ''),
                r.emergencyType || 'N/A',
                r.status || 'N/A',
                r.priority || 'N/A',
                r.callerName || r.citizen?.name || 'N/A',
                r.citizen?.phone || r.phoneNumber || 'N/A',
                `"${r.location?.address || 'N/A'}"`
            ]);

            const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Rescue_Reports_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export failed:', error);
        } finally {
            setTimeout(() => setIsExporting(false), 1000); // Visual feedback duration
        }
    };

    const getStatusStyle = (status) => {
        switch(status) {
            case 'Active': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'Resolved': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'Assigned': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'Responding': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
        }
    };

    const filteredReports = reports.filter(r => {
        const query = search.toLowerCase();
        return r._id.toLowerCase().includes(query) || 
               (r.emergencyType || '').toLowerCase().includes(query) ||
               (r.status || '').toLowerCase().includes(query);
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-6">
                <div className="flex items-center gap-6">
                     <div className="w-16 h-16 bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center rounded-[1.5rem] shadow-xl shadow-slate-900/20 transform hover:scale-105 transition-transform duration-300">
                        <FileText size={28} className="text-white" />
                     </div>
                     <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Mission <span className="text-red-600 italic">Reports</span></h1>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mt-2">Historical Database • Operations Log</p>
                     </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64 group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search size={18} className="text-slate-400 group-focus-within:text-red-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search reports..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="block w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500/30 focus:bg-white focus:ring-4 focus:ring-red-500/10 transition-all"
                        />
                    </div>
                    <button 
                        onClick={handleExportCSV}
                        disabled={isExporting || reports.length === 0}
                        className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 hover:-translate-y-1 shadow-xl shadow-slate-900/20 transition-all disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {isExporting ? <Loader2 size={18} className="animate-spin" /> : <DownloadCloud size={18} />}
                        {isExporting ? 'Exporting...' : 'Export CSV'}
                    </button>
                </div>
            </header>

            {/* Content Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-red-400/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 mix-blend-multiply opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="flex items-center justify-between p-8 border-b border-slate-50 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-50 rounded-xl">
                            <ShieldAlert size={20} className="text-red-600" />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Operational Ledger</h2>
                    </div>
                     <span className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest">
                        {filteredReports.length} {filteredReports.length === 1 ? 'Record' : 'Records'}
                    </span>
                </div>

                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="p-6 font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">Mission ID / Time</th>
                                <th className="p-6 font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">Classification</th>
                                <th className="p-6 font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">Status</th>
                                <th className="p-6 font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">Location Vector</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-24 text-center">
                                        <Loader2 size={40} className="text-red-500 animate-spin mx-auto mb-4" />
                                        <p className="text-slate-400 font-black uppercase text-xs tracking-widest">Decrypting Archives...</p>
                                    </td>
                                </tr>
                            ) : filteredReports.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-24 text-center bg-slate-50/50">
                                        <div className="w-20 h-20 bg-white shadow-xl shadow-slate-200/50 rounded-3xl flex items-center justify-center mx-auto mb-6 transform -rotate-6">
                                            <ShieldAlert size={32} className="text-slate-300" />
                                        </div>
                                        <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">No matching records found</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredReports.map((report) => (
                                    <tr key={report._id} className="hover:bg-red-50/30 transition-colors cursor-pointer group">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-red-500 transition-colors" />
                                                <div>
                                                    <span className="font-mono text-xs font-black text-slate-900 block mb-1">
                                                        {report._id?.slice(-8).toUpperCase()}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-2">
                                                        {new Date(report.createdAt).toLocaleDateString()} • {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className="font-bold text-slate-900 text-sm block mb-1">{report.emergencyType || 'Unclassified'}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{report.priority || 'Standard'} Priority</span>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-colors ${getStatusStyle(report.status)}`}>
                                                {report.status || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <p className="font-bold text-slate-600 text-xs w-48 lg:w-64 truncate">
                                                {report.location?.address || 'Restricted Coordinates'}
                                            </p>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RescueReports;

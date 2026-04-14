import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, ScatterController, RadialLinearScale,
    Filler, Tooltip, Legend
} from 'chart.js';
import { Line, Bar, PolarArea, Doughnut, Scatter } from 'react-chartjs-2';
import {
    RefreshCw, TrendingUp, BarChart2, Globe, AlertTriangle,
    Crosshair, Download, Activity
} from 'lucide-react';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, ScatterController, RadialLinearScale,
    Filler, Tooltip, Legend
);

const getToken = () => JSON.parse(localStorage.getItem('userInfo') || '{}').token;

// ── Palette helpers ──────────────────────────────────────────────────────────
const PALETTES = {
    primary: ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'],
    pastelBg: ['rgba(99,102,241,.15)', 'rgba(139,92,246,.15)', 'rgba(6,182,212,.15)', 'rgba(16,185,129,.15)', 'rgba(245,158,11,.15)', 'rgba(239,68,68,.15)', 'rgba(236,72,153,.15)', 'rgba(20,184,166,.15)'],
    scatter: {
        'Women Safety': '#ec4899',
        'Harassment': '#f43f5e',
        'Domestic Violence': '#9333ea',
        'Medical': '#06b6d4',
        'Fire': '#f97316',
        'Accident': '#eab308',
        'Crime': '#6366f1',
        'Natural Disaster': '#10b981',
        'Other': '#94a3b8',
    }
};

const baseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { labels: { font: { family: 'Inter, sans-serif', size: 12 }, color: '#64748b', padding: 16 } },
        tooltip: {
            backgroundColor: '#1e293b',
            titleFont: { family: 'Inter, sans-serif', weight: 'bold' },
            bodyFont: { family: 'Inter, sans-serif' },
            padding: 12,
            cornerRadius: 10
        }
    }
};

// ── Chart Card wrapper ───────────────────────────────────────────────────────
const ChartCard = ({ title, subtitle, icon: Icon, iconColor = 'text-indigo-600', iconBg = 'bg-indigo-50', children, height = 320 }) => (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${iconBg}`}>
                <Icon size={18} className={iconColor} />
            </div>
            <div>
                <h3 className="font-bold text-slate-900 text-base">{title}</h3>
                {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
        </div>
        <div className="p-5" style={{ height }}>
            {children}
        </div>
    </div>
);

// ── StatPill ─────────────────────────────────────────────────────────────────
const StatPill = ({ label, value, color }) => (
    <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${color}`}>
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xl font-black">{value}</span>
    </div>
);

// ════════════════════════════════════════════════════════════════════════════
const AnalyticsReports = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastRefresh, setLastRefresh] = useState(null);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/admin/analytics', {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            setData(res.data);
            setLastRefresh(new Date());
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAnalytics(); }, []);

    // ── 1. Line Chart — Monthly Registered Complaints ──────────────────────
    const lineChartData = data ? {
        labels: data.monthlyTrend.map(m => m.label),
        datasets: [{
            label: 'Registered Complaints',
            data: data.monthlyTrend.map(m => m.count),
            fill: true,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99,102,241,0.12)',
            borderWidth: 2.5,
            pointBackgroundColor: '#6366f1',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5,
            tension: 0.4
        }]
    } : null;

    const lineOptions = {
        ...baseChartOptions,
        plugins: {
            ...baseChartOptions.plugins,
            legend: { display: false }
        },
        scales: {
            x: {
                grid: { color: '#f1f5f9' },
                ticks: { color: '#94a3b8', font: { size: 11 } }
            },
            y: {
                beginAtZero: true,
                grid: { color: '#f1f5f9' },
                ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 }
            }
        }
    };

    // ── 2. Mixed Bar Chart — Dept-wise + Category-wise ────────────────────
    const maxLen = data ? Math.max(
        (data.byDepartment || []).length,
        (data.byCategory || []).length
    ) : 0;
    const mixedLabels = data ? Array.from({ length: maxLen }, (_, i) => {
        const d = data.byDepartment?.[i]?.name || '';
        const c = data.byCategory?.[i]?._id || '';
        return d || c || `#${i + 1}`;
    }) : [];

    const mixedChartData = data ? {
        labels: mixedLabels,
        datasets: [
            {
                type: 'bar',
                label: 'By Department',
                data: (data.byDepartment || []).map(d => d.count),
                backgroundColor: 'rgba(99,102,241,0.8)',
                borderRadius: 6,
                borderSkipped: false,
                order: 2
            },
            {
                type: 'bar',
                label: 'By Category',
                data: (data.byCategory || []).map(c => c.count),
                backgroundColor: 'rgba(16,185,129,0.75)',
                borderRadius: 6,
                borderSkipped: false,
                order: 1
            }
        ]
    } : null;

    const mixedOptions = {
        ...baseChartOptions,
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#94a3b8', font: { size: 10 }, maxRotation: 35 }
            },
            y: {
                beginAtZero: true,
                grid: { color: '#f1f5f9' },
                ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 }
            }
        }
    };

    // ── 3. Polar Area — Complaints by Location ────────────────────────────
    const polarData = data ? {
        labels: (data.byArea || []).map(a => a._id || 'Unknown'),
        datasets: [{
            label: 'Complaints',
            data: (data.byArea || []).map(a => a.count),
            backgroundColor: PALETTES.pastelBg,
            borderColor: PALETTES.primary,
            borderWidth: 1.5
        }]
    } : null;

    const polarOptions = {
        ...baseChartOptions,
        scales: {
            r: {
                ticks: { color: '#94a3b8', backdropColor: 'transparent', font: { size: 10 } },
                grid: { color: '#f1f5f9' }
            }
        }
    };

    // ── 4. Doughnut — SOS by Emergency Type ─────────────────────────────
    const sosTypes = data?.sosStats?.byType || [];
    const sosDoughnutData = sosTypes.length > 0 ? {
        labels: sosTypes.map(t => t._id || 'Unknown'),
        datasets: [{
            label: 'SOS Incidents',
            data: sosTypes.map(t => t.count),
            backgroundColor: PALETTES.primary.slice(0, sosTypes.length),
            borderColor: '#fff',
            borderWidth: 3,
            hoverOffset: 12
        }]
    } : null;

    const doughnutOptions = {
        ...baseChartOptions,
        cutout: '65%',
        plugins: {
            ...baseChartOptions.plugins,
            legend: {
                position: 'right',
                labels: {
                    font: { family: 'Inter, sans-serif', size: 11 },
                    color: '#64748b',
                    padding: 14,
                    boxWidth: 12,
                    boxHeight: 12
                }
            }
        }
    };

    // ── 5. Scatter — SOS Cases: Hour of Day vs Priority ──────────────────
    const scatterPoints = data?.sosScatter || [];
    const typeGroups = {};
    scatterPoints.forEach(pt => {
        if (!typeGroups[pt.type]) typeGroups[pt.type] = [];
        typeGroups[pt.type].push({ x: pt.x, y: pt.y });
    });

    const scatterData = {
        datasets: Object.entries(typeGroups).map(([type, points]) => ({
            label: type,
            data: points,
            backgroundColor: PALETTES.scatter[type] || '#94a3b8',
            pointRadius: 6,
            pointHoverRadius: 8
        }))
    };

    const scatterOptions = {
        ...baseChartOptions,
        scales: {
            x: {
                type: 'linear',
                min: 0,
                max: 23,
                title: { display: true, text: 'Hour of Day (0–23)', color: '#64748b', font: { size: 11 } },
                grid: { color: '#f1f5f9' },
                ticks: { color: '#94a3b8', font: { size: 10 }, stepSize: 2 }
            },
            y: {
                type: 'linear',
                min: 0,
                max: 4.5,
                title: { display: true, text: 'Priority Level (1=Low → 4=Critical)', color: '#64748b', font: { size: 11 } },
                grid: { color: '#f1f5f9' },
                ticks: {
                    color: '#94a3b8',
                    font: { size: 10 },
                    callback: v => ({ 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' }[v] || '')
                }
            }
        }
    };

    // ── Overview metric strips ─────────────────────────────────────────────
    const overview = data?.overview;

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-slate-500 font-semibold">Loading analytics data…</p>
        </div>
    );

    return (
        <div className="space-y-8 pb-10">
            {/* ── Header ── */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-xl">
                            <Activity size={24} className="text-indigo-600" />
                        </div>
                        Analytics & Reports
                    </h1>
                    <p className="text-slate-500 mt-1 ml-14 text-sm">
                        Live charts powered by real-time backend data
                        {lastRefresh && (
                            <span className="ml-2 text-slate-400">
                                · Last updated {lastRefresh.toLocaleTimeString()}
                            </span>
                        )}
                    </p>
                </div>
                <button
                    onClick={fetchAnalytics}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh Charts
                </button>
            </header>

            {/* ── Overview Pills ── */}
            {overview && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                        { label: 'Citizens', value: overview.totalUsers, color: 'bg-violet-50 text-violet-700 border-violet-200' },
                        { label: 'Officers', value: overview.totalOfficers, color: 'bg-blue-50 text-blue-700 border-blue-200' },
                        { label: 'Complaints', value: overview.totalComplaints, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
                        { label: 'Pending', value: overview.pendingComplaints, color: 'bg-amber-50 text-amber-700 border-amber-200' },
                        { label: 'Resolved', value: overview.resolvedComplaints, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                        { label: 'SOS Active', value: overview.activeSOS, color: 'bg-red-50 text-red-700 border-red-200' },
                    ].map(({ label, value, color }) => (
                        <StatPill key={label} label={label} value={value} color={color} />
                    ))}
                </div>
            )}

            {/* ── Row 1: Line Chart (full width) ── */}
            <ChartCard
                title="Monthly Complaint Trend"
                subtitle="Month-wise registered complaints – last 12 months"
                icon={TrendingUp}
                iconColor="text-indigo-600"
                iconBg="bg-indigo-50"
                height={300}
            >
                {lineChartData ? (
                    <Line data={lineChartData} options={lineOptions} />
                ) : (
                    <p className="text-slate-400 text-sm text-center pt-10">No data available</p>
                )}
            </ChartCard>

            {/* ── Row 2: Mixed Bar (dept + category) ── */}
            <ChartCard
                title="Complaints by Department vs Category"
                subtitle="Mixed bar comparison – both datasets on same chart"
                icon={BarChart2}
                iconColor="text-blue-600"
                iconBg="bg-blue-50"
                height={320}
            >
                {mixedChartData ? (
                    <Bar data={mixedChartData} options={mixedOptions} />
                ) : (
                    <p className="text-slate-400 text-sm text-center pt-10">No data available</p>
                )}
            </ChartCard>

            {/* ── Row 3: Polar Area + Radar side by side ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Polar Area — Location */}
                <ChartCard
                    title="Complaints by Location"
                    subtitle="Polar area – complaint density per area"
                    icon={Globe}
                    iconColor="text-teal-600"
                    iconBg="bg-teal-50"
                    height={340}
                >
                    {polarData && polarData.labels.length > 0 ? (
                        <PolarArea data={polarData} options={polarOptions} />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                            <Globe size={40} className="mb-3 opacity-30" />
                            <p className="text-sm font-medium">No location data yet</p>
                            <p className="text-xs mt-1">Complaints with addresses will appear here</p>
                        </div>
                    )}
                </ChartCard>

                {/* Doughnut — SOS by Emergency Type */}
                <ChartCard
                    title="SOS by Emergency Type"
                    subtitle="Doughnut breakdown of all SOS incidents by category"
                    icon={AlertTriangle}
                    iconColor="text-orange-600"
                    iconBg="bg-orange-50"
                    height={340}
                >
                    {sosDoughnutData ? (
                        <div className="relative h-full flex items-center">
                            <Doughnut data={sosDoughnutData} options={doughnutOptions} />
                            {/* Centre total */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ paddingRight: '30%' }}>
                                <div className="text-center">
                                    <p className="text-3xl font-black text-slate-900">{data?.sosStats?.total ?? 0}</p>
                                    <p className="text-xs text-slate-500 font-semibold">Total SOS</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                            <AlertTriangle size={40} className="mb-3 opacity-30" />
                            <p className="text-sm font-medium">No SOS data yet</p>
                            <p className="text-xs mt-1">SOS incidents will appear as they are reported</p>
                        </div>
                    )}
                </ChartCard>
            </div>

            {/* ── Row 4: Scatter — SOS Hour vs Priority ── */}
            <ChartCard
                title="SOS Cases Distribution"
                subtitle="Scatter plot – Hour of day (X) vs Priority level (Y) per emergency type"
                icon={Activity}
                iconColor="text-rose-600"
                iconBg="bg-rose-50"
                height={360}
            >
                {scatterPoints.length > 0 ? (
                    <Scatter data={scatterData} options={scatterOptions} />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400">
                        <Activity size={40} className="mb-3 opacity-30" />
                        <p className="text-sm font-medium">No SOS scatter data available</p>
                        <p className="text-xs mt-1">SOS incidents will appear here as they are reported</p>
                    </div>
                )}
            </ChartCard>

            {/* ── Row 5: SOS Type summary table ── */}
            {data?.sosStats?.byType?.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                        <div className="p-2.5 bg-orange-50 rounded-xl">
                            <AlertTriangle size={18} className="text-orange-500" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900">SOS Breakdown by Emergency Type</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Total incidents grouped by emergency category</p>
                        </div>
                    </div>
                    <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {data.sosStats.byType.map((t, i) => (
                            <div key={t._id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50 hover:border-indigo-200 transition-colors">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm flex-shrink-0"
                                    style={{ backgroundColor: PALETTES.primary[i % PALETTES.primary.length] }}>
                                    {t.count}
                                </div>
                                <p className="text-sm font-bold text-slate-700 leading-tight">{t._id || 'Unknown'}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalyticsReports;

import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Users, FileText, BarChart2, Settings,
    Shield, Tag, Phone, AlertTriangle, Menu, X, ChevronRight,
    Bell, LogOut, Siren, Zap, TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// ─────────────────────────────────────────────────────────────────────────────
// Navigation structure
// ─────────────────────────────────────────────────────────────────────────────
const NAV_GROUPS = [
    {
        label: 'Dashboard',
        items: [
            { path: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        ]
    },
    {
        label: 'Management',
        items: [
            { path: '/admin/departments', label: 'Departments', icon: Shield },
            { path: '/admin/categories', label: 'Categories', icon: Tag },
            { path: '/admin/users', label: 'Users & Officers', icon: Users },
        ]
    },
    {
        label: 'Emergency',
        items: [
            { path: '/admin/emergency-contacts', label: 'Emergency Contacts', icon: Phone },
            { path: '/admin/sos', label: 'SOS Alerts', icon: Siren, badge: 'live' },
            { path: '/admin/complaints', label: 'Complaints', icon: FileText },
        ]
    },
    {
        label: 'Insights',
        items: [
            { path: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
            { path: '/admin/reports', label: 'Data Reports', icon: FileText },
            { path: '/admin/settings', label: 'Settings', icon: Settings },
        ]
    },
];

// page titles map
const PAGE_TITLES = {
    '/admin': { title: 'Dashboard Overview', sub: 'System health at a glance' },
    '/admin/departments': { title: 'Department Management', sub: 'Manage city departments' },
    '/admin/categories': { title: 'Category Management', sub: 'Complaint & SOS categories' },
    '/admin/users': { title: 'User Management', sub: 'Officers, citizens & roles' },
    '/admin/emergency-contacts': { title: 'Emergency Contacts', sub: 'Manage contact directory' },
    '/admin/sos': { title: 'SOS Alerts', sub: 'Live emergency monitoring' },
    '/admin/complaints': { title: 'Complaint Monitor', sub: 'Track & assign complaints' },
    '/admin/analytics': { title: 'Analytics & Reports', sub: 'Charts & data insights' },
    '/admin/reports': { title: 'Data Reports', sub: 'Exportable unified data ledger' },
    '/admin/settings': { title: 'System Settings', sub: 'Configure your system' },
};

// ─────────────────────────────────────────────────────────────────────────────
// NavItem
// ─────────────────────────────────────────────────────────────────────────────
const NavItem = ({ item, collapsed, onClose }) => (
    <NavLink
        to={item.path}
        end={item.end}
        onClick={onClose}
        className={({ isActive }) =>
            `group relative flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-semibold
             transition-all duration-200 cursor-pointer select-none
             ${isActive
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }
             ${collapsed ? 'justify-center px-0' : ''}`
        }
    >
        {({ isActive }) => (
            <>
                {/* Icon */}
                <span className={`flex-shrink-0 transition-all duration-200
                    ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}
                    ${collapsed ? 'text-base' : ''}`}>
                    <item.icon size={19} strokeWidth={isActive ? 2.5 : 2} />
                </span>

                {/* Label */}
                {!collapsed && (
                    <span className="flex-1 truncate">{item.label}</span>
                )}

                {/* LIVE badge */}
                {item.badge === 'live' && !collapsed && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black tracking-wider">
                        <span className="w-1 h-1 rounded-full bg-white animate-ping" />
                        LIVE
                    </span>
                )}
                {item.badge === 'live' && collapsed && (
                    <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-rose-400 border-2 border-violet-900 animate-pulse" />
                )}

                {/* Arrow */}
                {!collapsed && !isActive && (
                    <ChevronRight size={13} className="opacity-0 group-hover:opacity-50 transition-all duration-150 -mr-0.5" />
                )}

                {/* Tooltip when collapsed */}
                {collapsed && (
                    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl shadow-xl
                                    opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-150
                                    border border-white/10">
                        {item.label}
                        {item.badge === 'live' && <span className="ml-1.5 text-rose-400">● LIVE</span>}
                    </div>
                )}
            </>
        )}
    </NavLink>
);

// ─────────────────────────────────────────────────────────────────────────────
// Sidebar
// ─────────────────────────────────────────────────────────────────────────────
const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
    const { user, logout } = useAuth();
    const name = user?.name || 'Administrator';
    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const inner = (isMobile = false) => (
        <div className="flex flex-col h-full">

            {/* ── Brand ── */}
            <div className={`flex items-center border-b border-white/10 transition-all duration-300
                ${collapsed && !isMobile ? 'px-3 py-5 justify-center' : 'px-5 py-4 justify-between'}`}>
                {(!collapsed || isMobile) && (
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shadow-inner">
                                <Shield size={20} className="text-white" />
                            </div>
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 shadow" />
                        </div>
                        <div>
                            <h1 className="font-black text-white text-base tracking-tight leading-none">QuickFix</h1>
                            <p className="text-[11px] text-white/50 font-semibold mt-0.5">City Admin Portal</p>
                        </div>
                    </div>
                )}
                {collapsed && !isMobile && (
                    <div className="relative">
                        <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                            <Shield size={20} className="text-white" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900" />
                    </div>
                )}

                {/* Collapse toggle (desktop) */}
                {!isMobile && (
                    <button
                        onClick={() => setCollapsed(c => !c)}
                        className="hidden md:flex w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 items-center justify-center text-white/60 hover:text-white transition-all duration-150 flex-shrink-0"
                    >
                        <ChevronRight size={14} className={`transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`} />
                    </button>
                )}
                {/* Mobile close */}
                {isMobile && (
                    <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all">
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* ── Navigation ── */}
            <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-4 scrollbar-none">
                {NAV_GROUPS.map(group => (
                    <div key={group.label}>
                        {(!collapsed || isMobile) && (
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-white/30 px-3 mb-1.5">
                                {group.label}
                            </p>
                        )}
                        {collapsed && !isMobile && (
                            <div className="h-px bg-white/10 mx-2 mb-2" />
                        )}
                        <div className="space-y-0.5">
                            {group.items.map(item => (
                                <NavItem
                                    key={item.path}
                                    item={item}
                                    collapsed={collapsed && !isMobile}
                                    onClose={() => isMobile && setMobileOpen(false)}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* ── User footer ── */}
            <div className="p-3 border-t border-white/10 space-y-2">
                <div className={`flex items-center gap-3 p-2.5 rounded-2xl bg-white/8 hover:bg-white/12 transition-all cursor-pointer
                    ${collapsed && !isMobile ? 'justify-center' : ''}`}>
                    <div className="relative flex-shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center font-black text-sm text-white shadow-md">
                            {initials}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900" />
                    </div>
                    {(!collapsed || isMobile) && (
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate leading-tight">{name}</p>
                            <p className="text-[11px] text-white/40 font-medium">Super Admin</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside
                className={`hidden md:flex flex-col flex-shrink-0 bg-slate-900 transition-all duration-300 ease-in-out shadow-2xl shadow-black/30
                    ${collapsed ? 'w-[72px]' : 'w-64'}`}
            >
                {inner(false)}
            </aside>

            {/* Mobile drawer */}
            <aside
                className={`md:hidden fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 flex flex-col
                    transform transition-transform duration-300 ease-in-out shadow-2xl
                    ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {inner(true)}
            </aside>
        </>
    );
};


const TopBar = ({ setMobileOpen }) => {
    const { logout } = useAuth();
    const location = useLocation();
    const info = PAGE_TITLES[location.pathname] || { title: 'Admin Panel', sub: '' };
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

    return (
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 flex items-center justify-between px-5 py-3 gap-4 shadow-sm">
            {/* Left */}
            <div className="flex items-center gap-3 min-w-0">
                <button
                    onClick={() => setMobileOpen(o => !o)}
                    className="md:hidden w-9 h-9 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-600 flex items-center justify-center transition-colors flex-shrink-0"
                >
                    <Menu size={18} />
                </button>
                <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-slate-900 leading-tight truncate">{info.title}</h2>
                    <p className="text-xs text-slate-400 font-medium hidden sm:block">{info.sub} · {dateStr}</p>
                </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {/* Online badge */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold
                                bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                </div>

                {/* SOS live indicator */}
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold
                                bg-rose-50 text-rose-600 border border-rose-200">
                    <Siren size={12} className="animate-pulse" />
                    SOS Live
                </div>

                {/* Notification */}
                <button className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-violet-50 hover:text-violet-600 text-slate-500 flex items-center justify-center transition-all">
                    <Bell size={17} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full border border-white" />
                </button>
                
                {/* Logout */}
                <button 
                    onClick={logout}
                    className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-all group shrink-0 ml-1"
                    title="Sign Out"
                >
                    <LogOut size={17} className="group-hover:scale-110 transition-transform" />
                </button>
            </div>
        </header>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Root Layout
// ─────────────────────────────────────────────────────────────────────────────
const AdminLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();

    useEffect(() => { setMobileOpen(false); }, [location.pathname]);

    return (
        <div className="flex min-h-screen bg-slate-50/80">
            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
            />

            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Page area */}
            <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                <TopBar setMobileOpen={setMobileOpen} />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;

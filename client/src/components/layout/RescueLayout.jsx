
import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, Radio, Navigation, BellRing, Activity, LogOut, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const RescueLayout = () => {
    const { logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    const menuItems = [
        { path: '/rescue', label: 'Availability', icon: LayoutDashboard },
        { path: '/rescue/requests', label: 'Emergency Requests', icon: BellRing, isAlert: true },
        { path: '/rescue/tracking', label: 'Live Tracking', icon: Navigation },
        { path: '/rescue/status', label: 'Status Updates', icon: Activity },
        { path: '/rescue/reports', label: 'Reports', icon: FileText },
    ];

    const SidebarContent = () => (
        <>
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-600 rounded-lg animate-pulse">
                        <Radio size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg">Rapid Response</h1>
                        <p className="text-xs text-slate-400">Rescue Team</p>
                    </div>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400">
                    <Radio size={24} />
                </button>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/rescue'}
                        onClick={() => setIsSidebarOpen(false)}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? 'bg-red-600 text-white shadow-lg shadow-red-900/50'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={20} className={item.isAlert ? "text-red-400" : ""} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>



            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50">
                    <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center font-bold">
                        RT
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-medium">Team Alpha</p>
                        <p className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                            ONLINE
                        </p>
                    </div>
                </div>
            </div>
        </>
    );

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-20 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-red-600 rounded">
                        <Radio size={16} className="text-white" />
                    </div>
                    <span className="font-bold">Rapid Response</span>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={logout} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <LogOut size={20} />
                    </button>
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-400 hover:text-white">
                        <LayoutDashboard size={24} />
                    </button>
                </div>
            </div>

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <SidebarContent />
            </aside>

            {/* Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 relative">
                {/* Desktop Header */}
                <header className="hidden md:flex h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 items-center justify-end px-8 shrink-0 relative z-20 sticky top-0">
                    <button 
                        onClick={logout}
                        className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 rounded-xl transition-all font-bold text-sm border border-slate-100 hover:border-rose-200 shadow-sm"
                    >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-4 md:p-8 mt-16 md:mt-0 relative z-10 w-full min-h-0">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default RescueLayout;

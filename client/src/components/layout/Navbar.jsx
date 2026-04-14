import React from 'react';
import { Menu, Bell, Search, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation, Link, useNavigate } from 'react-router-dom';

const PAGE_META = {
    '/citizen': { title: 'Dashboard', subtitle: 'Welcome back! Here\'s your activity overview.' },
    '/citizen/raise-complaint': { title: 'Raise Complaint', subtitle: 'Report a civic issue in your area.' },
    '/citizen/track-complaints': { title: 'Track Complaints', subtitle: 'Monitor the progress of your reports.' },
    '/citizen/emergency-contacts': { title: 'Emergency Contacts', subtitle: 'Quick access to emergency numbers.' },
    '/citizen/sos': { title: 'Emergency SOS', subtitle: 'Trigger an emergency alert instantly.' },
    '/emergency-sos': { title: 'Emergency SOS', subtitle: 'Trigger an emergency alert instantly.' },
};

const Navbar = ({ onMenuClick }) => {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout?.();
        navigate('/login');
    };

    const meta = PAGE_META[pathname] || { title: 'QuickFix', subtitle: 'Citizen Portal' };

    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    return (
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-lg border-b border-slate-100 shadow-sm px-4 sm:px-6 h-16 flex items-center justify-between">

            {/* Left — mobile menu + page title */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                >
                    <Menu size={22} />
                </button>
                <div className="hidden sm:block">
                    <h1 className="text-base font-extrabold text-slate-900 leading-none">{meta.title}</h1>
                    <p className="text-xs text-slate-400 mt-0.5">{meta.subtitle}</p>
                </div>
            </div>

            {/* Right — greeting + user */}
            <div className="flex items-center gap-3">

                {/* Greeting chip */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-xl border border-indigo-100">
                    <span className="text-xs font-semibold text-indigo-700">
                        {greeting}, {user?.name?.split(' ')[0] || 'Citizen'}! 👋
                    </span>
                </div>

                <Link 
                    to="/emergency-sos" 
                    className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded-xl shadow-lg shadow-red-500/30 hover:bg-red-700 transition-all animate-pulse"
                >
                    <ShieldAlert size={16} />
                    <span className="text-xs font-black uppercase tracking-wider hidden xs:block">SOS</span>
                </Link>

                {/* Notification bell */}
                <button className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors">
                    <Bell size={19} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
                </button>

                {/* User avatar */}
                <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-900 leading-none">{user?.name || 'Citizen'}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{user?.city || user?.role || 'Citizen'}</p>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow border-2 border-white">
                        {initials}
                    </div>
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors ml-1"
                >
                    <LogOut size={19} />
                </button>
            </div>
        </header>
    );
};

export default Navbar;

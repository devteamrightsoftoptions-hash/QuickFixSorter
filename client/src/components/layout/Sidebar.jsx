import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, FilePlus, ListChecks, Phone,
    ShieldAlert, X, ChevronRight, LogOut, Shield, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
    {
        label: 'Main',
        items: [
            { path: '/citizen', label: 'Overview', icon: LayoutDashboard, exact: true },
        ]
    },
    {
        label: 'Complaints',
        items: [
            { path: '/citizen/raise-complaint', label: 'Raise Complaint', icon: FilePlus },
            { path: '/citizen/track-complaints', label: 'Track Complaints', icon: ListChecks },
        ]
    },
    {
        label: 'Emergency',
        items: [
            { path: '/citizen/emergency-contacts', label: 'Emergency Contacts', icon: Phone },
            { path: '/citizen/sos', label: 'SOS Alert', icon: ShieldAlert, emergency: true },
        ]
    },
    {
        label: 'My Requests',
        items: [
            { path: '/citizen/sos-status', label: 'My SOS Status', icon: Activity, sosStatus: true },
        ]
    },
];

const SidebarContent = ({ onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout?.();
        navigate('/login');
    };

    const initials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    return (
        <div className="h-full flex flex-col bg-slate-900 text-white select-none">

            {/* Logo */}
            <div className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <Shield size={18} className="text-white" />
                    </div>
                    <div>
                        <p className="font-extrabold text-white text-base leading-none">QuickFix</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Citizen Portal</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
                {navGroups.map((group) => (
                    <div key={group.label}>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
                            {group.label}
                        </p>
                        <div className="space-y-0.5">
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.exact}
                                    onClick={() => window.innerWidth < 1024 && onClose?.()}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium relative
                                        ${item.emergency
                                            ? isActive
                                                ? 'bg-red-500/20 text-red-400'
                                                : 'text-red-400 hover:bg-red-500/10'
                                            : item.sosStatus
                                                ? isActive
                                                    ? 'bg-amber-500/20 text-amber-400'
                                                    : 'text-amber-400 hover:bg-amber-500/10'
                                            : isActive
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <item.icon
                                                size={17}
                                                className={`flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}
                                            />
                                            <span className="flex-1">{item.label}</span>
                                            {item.emergency && (
                                                <span className="flex items-center gap-1 text-[9px] font-black bg-red-500 text-white px-1.5 py-0.5 rounded-full">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping inline-block" />
                                                    LIVE
                                                </span>
                                            )}
                                            {item.sosStatus && (
                                                <span className="text-[9px] font-black bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">
                                                    TRACK
                                                </span>
                                            )}
                                            {isActive && !item.emergency && (
                                                <ChevronRight size={13} className="text-indigo-300" />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User Card */}
            <div className="p-3 border-t border-slate-800">
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-800/60">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white text-sm flex-shrink-0 shadow border-2 border-slate-900">
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{user?.name || 'Citizen'}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user?.email || ''}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Sidebar = ({ isOpen, onClose }) => (
    <>
        {/* Desktop */}
        <aside className="hidden lg:block w-64 h-screen fixed left-0 top-0 z-40">
            <SidebarContent />
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    />
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                        className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden"
                    >
                        <SidebarContent onClose={onClose} />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    </>
);

export default Sidebar;

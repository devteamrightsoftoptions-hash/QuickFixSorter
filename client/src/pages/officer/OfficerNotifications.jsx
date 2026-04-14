
import React from 'react';
import { Bell, AlertTriangle, Radio, CheckCircle, Clock } from 'lucide-react';

const OfficerNotifications = () => {
    const notifications = [
        {
            id: 1,
            type: 'Rescue Alert',
            title: 'Rescue Team Alpha Arrived at Location',
            message: 'Unit KA-01-EQ-2024 has reached the SOS site at Indiranagar.',
            time: '2 mins ago',
            icon: Radio,
            color: 'blue'
        },
        {
            id: 2,
            type: 'Escalation',
            title: 'Complaint Escalation Warning',
            message: 'Complaint #CMP-2024-001 (Pothole) has exceeded 48 hours without update.',
            time: '1 hour ago',
            icon: AlertTriangle,
            color: 'orange'
        },
        {
            id: 3,
            type: 'System',
            title: 'Shift Handover Complete',
            message: 'Officer Ravi (Night Shift) has logged out.',
            time: '3 hours ago',
            icon: CheckCircle,
            color: 'green'
        },
        {
            id: 4,
            type: 'Critical',
            title: 'High Severity Impact - Traffic',
            message: 'Multiple reports of signal failure at Sony World Junction.',
            time: '5 hours ago',
            icon: AlertTriangle,
            color: 'red'
        }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Notifications Center</h1>
                    <p className="text-slate-500 mt-1">Updates, Alerts, and Escalations</p>
                </div>
                <button className="text-sm font-bold text-blue-600 hover:text-blue-700">
                    Mark all as read
                </button>
            </header>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                    {notifications.map((item) => (
                        <div key={item.id} className="p-6 hover:bg-slate-50 transition-colors flex gap-4 items-start cursor-pointer group">
                            <div className={`p-3 rounded-xl bg-${item.color}-50 text-${item.color}-600`}>
                                <item.icon size={20} />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                        {item.title}
                                    </h3>
                                    <span className="text-xs text-slate-400 font-medium whitespace-nowrap flex items-center gap-1">
                                        <Clock size={12} /> {item.time}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-600 mt-1">{item.message}</p>
                            </div>
                            {item.color === 'red' || item.color === 'orange' ? (
                                <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                            ) : null}
                        </div>
                    ))}
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                    <button className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        View Older Notifications
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OfficerNotifications;

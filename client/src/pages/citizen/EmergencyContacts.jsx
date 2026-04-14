import React from 'react';
import { Phone, Shield, HeartPulse, Flame, Search, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const ContactCard = ({ title, number, icon: Icon, color, description }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
    >
        <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl ${color.bg} ${color.text} group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
            </div>
            <a href={`tel:${number}`} className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors">
                <Phone size={16} /> Call
            </a>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-1">{title}</h3>
        <p className="text-3xl font-black text-slate-400 mb-3 tracking-tighter group-hover:text-slate-900 transition-colors">
            {number}
        </p>
        <p className="text-sm text-slate-500 line-clamp-2">{description}</p>
    </motion.div>
);

const EmergencyContacts = () => {
    const contacts = [
        {
            title: 'Police Emergency',
            number: '100',
            icon: Shield,
            color: { bg: 'bg-blue-100', text: 'text-blue-600' },
            description: 'For immediate police assistance, crime reporting, or law enforcement emergencies.'
        },
        {
            title: 'Ambulance',
            number: '102',
            icon: HeartPulse,
            color: { bg: 'bg-red-100', text: 'text-red-600' },
            description: 'Medical emergencies, accidents, and urgent health-related transport services.'
        },
        {
            title: 'Fire Brigade',
            number: '101',
            icon: Flame,
            color: { bg: 'bg-orange-100', text: 'text-orange-600' },
            description: 'Reporting fire outbreaks, structural collapses, or rescue operations requiring fire services.'
        },
        {
            title: 'Women Helpline',
            number: '1091',
            icon: Shield,
            color: { bg: 'bg-purple-100', text: 'text-purple-600' },
            description: 'Emergency support for women in distress, domestic violence, or safety concerns.'
        },
        {
            title: 'Disaster Management',
            number: '108',
            icon: Shield,
            color: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
            description: 'Natural disasters, major accidents, and large-scale emergency coordination.'
        },
        {
            title: 'Child Helpline',
            number: '1098',
            icon: HeartPulse,
            color: { bg: 'bg-pink-100', text: 'text-pink-600' },
            description: 'Emergency assistance and protection for children in need of care or protection.'
        }
    ];

    return (
        <div className="space-y-8 p-4">
            <header className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-3xl text-white shadow-xl shadow-slate-200/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Emergency Contacts</h1>
                        <p className="text-slate-400 text-sm">Quick access to essential municipal and emergency services.</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contacts.map((contact, index) => (
                    <ContactCard key={index} {...contact} />
                ))}
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
                <div className="p-4 bg-blue-100 text-blue-600 rounded-full">
                    <Shield size={32} />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h4 className="text-lg font-bold text-blue-900">National Emergency Number: 112</h4>
                    <p className="text-blue-700 text-sm">112 is the pan-India single emergency response number for all types of emergencies.</p>
                </div>
                <button className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/25">
                    Call 112 Now
                </button>
            </div>
        </div>
    );
};

export default EmergencyContacts;

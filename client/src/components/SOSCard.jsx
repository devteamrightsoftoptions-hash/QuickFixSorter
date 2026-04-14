import React from 'react';
import { AlertTriangle, Clock, MapPin } from 'lucide-react';

const SOSCard = ({ sos, isSelected, onClick, onResolve }) => {
    return (
        <div 
            className={`p-5 rounded-2xl border-l-4 shadow-lg cursor-pointer transition-all ${
                isSelected 
                    ? 'bg-red-50 border-red-600 ring-2 ring-red-200' 
                    : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
            onClick={onClick}
        >
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded animate-pulse">
                        {sos.priority}
                    </span>
                    <span className="text-slate-500 text-xs flex items-center gap-1">
                        <Clock size={12} /> {Math.round((new Date() - new Date(sos.createdAt)) / 60000)}m ago
                    </span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                    #{sos._id.toString().slice(-6).toUpperCase()}
                </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1">{sos.emergencyType}</h3>
            <p className="text-slate-600 text-sm mb-4">{sos.description}</p>

            <div className="flex items-center gap-3 text-sm text-slate-500 bg-white/50 p-2 rounded-lg border border-slate-100">
                <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600">
                    {sos.citizen?.name?.charAt(0) || 'U'}
                </div>
                <div>
                    <p className="font-bold text-slate-900">{sos.citizen?.name || 'Unknown'}</p>
                    <p className="text-xs">{sos.citizen?.phone || 'No phone'}</p>
                </div>
            </div>

            <div className="flex gap-2 mt-4">
                <button 
                    className="flex-1 py-2 bg-green-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-green-500/30 hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                    onClick={(e) => {
                        e.stopPropagation();
                        onResolve(sos._id);
                    }}
                >
                    <AlertTriangle size={16} /> Mark as Resolved
                </button>
            </div>
        </div>
    );
};

export default SOSCard;

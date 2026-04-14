import React from 'react';
import { AlertTriangle, MapPin } from 'lucide-react';

const EmergencyDetails = ({ sos, onResolve }) => {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red-500" />
                    Emergency Details
                </h3>
                <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded">
                    {sos.status}
                </span>
            </div>
            
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-red-50 rounded-xl border border-red-100">
                        <h4 className="font-semibold text-red-900 mb-1">Emergency Type</h4>
                        <p className="text-lg font-bold text-red-600">{sos.emergencyType}</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                        <h4 className="font-semibold text-orange-900 mb-1">Priority</h4>
                        <p className="text-lg font-bold text-orange-600">{sos.priority}</p>
                    </div>
                </div>
                
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-semibold text-slate-900 mb-2">Description:</h4>
                    <p className="text-sm text-slate-600">{sos.description}</p>
                </div>
                
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-semibold text-slate-900 mb-2">Location:</h4>
                    <p className="text-sm text-slate-600 flex items-center gap-2">
                        <MapPin size={14} />
                        {sos.location?.address || 'Location not available'}
                    </p>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <h4 className="font-semibold text-blue-900 mb-2">Reported By:</h4>
                    <p className="text-sm text-blue-600">{sos.citizen?.name || 'Unknown'}</p>
                    <p className="text-xs text-blue-500">{sos.citizen?.phone || 'No contact'}</p>
                </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100">
                <button 
                    className="w-full py-3 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                    onClick={() => onResolve(sos._id)}
                >
                    <AlertTriangle size={18} />
                    Mark Emergency as Resolved
                </button>
            </div>
        </div>
    );
};

export default EmergencyDetails;

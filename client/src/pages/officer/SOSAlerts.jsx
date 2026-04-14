
import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import MapPlaceholder from '../../components/MapPlaceholder';
import SOSCard from '../../components/SOSCard';
import EmergencyDetails from '../../components/EmergencyDetails';
import axios from 'axios';

const SOSAlerts = () => {
    const [sosAlerts, setSosAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSOS, setSelectedSOS] = useState(null);

    useEffect(() => {
        fetchSOSAlerts();
    }, []);

    const fetchSOSAlerts = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            console.log('Fetching SOS alerts with token:', token ? 'Token exists' : 'No token');

            const response = await axios.get('/api/sos/active', {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('SOS Alerts Response:', response.data);

            setSosAlerts(response.data);
            if (response.data.length > 0) {
                setSelectedSOS(response.data[0]);
            }
        } catch (error) {
            console.error('Error fetching SOS alerts:', error);
            console.error('Error details:', error.response?.data);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (sosId, newStatus) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            await axios.put(`/api/sos/${sosId}/status`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            fetchSOSAlerts(); // Refresh data
        } catch (error) {
            console.error('Error updating SOS status:', error);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading SOS Alerts...</div>;
    }

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <ShieldAlert className="text-red-600" />
                        Live SOS Alerts
                    </h1>
                    <p className="text-slate-500 mt-1">Real-time emergency tracking</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-bold animate-pulse border border-red-100">
                    <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                    {sosAlerts.length} Active Emergencies
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Alerts List */}
                <div className="space-y-4">
                    {sosAlerts.length === 0 ? (
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
                            <AlertTriangle className="mx-auto text-slate-400 mb-4" size={48} />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Active SOS Alerts</h3>
                            <p className="text-slate-500">All emergency requests have been resolved</p>
                        </div>
                    ) : (
                        sosAlerts.map((sos) => (
                            <SOSCard
                                key={sos._id}
                                sos={sos}
                                isSelected={selectedSOS?._id === sos._id}
                                onClick={() => setSelectedSOS(sos)}
                                onResolve={handleStatusUpdate}
                            />
                        ))
                    )}
                </div>

                {/* Main Map View */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-1">
                        <div className="h-[500px] rounded-xl overflow-hidden relative">
                            {selectedSOS && selectedSOS.location?.coordinates ? (
                                <iframe
                                    title="Live SOS Location"
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    className="bg-slate-100"
                                    style={{ border: 0 }}
                                    src={`https://maps.google.com/maps?q=${selectedSOS.location.coordinates[1]},${selectedSOS.location.coordinates[0]}&z=16&output=embed`}
                                    allowFullScreen
                                ></iframe>
                            ) : (
                                <MapPlaceholder />
                            )}

                            {/* Overlay Live Data */}
                            {selectedSOS && (
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur p-4 rounded-xl shadow-lg border border-slate-100 w-64">
                                    <h4 className="font-bold text-slate-900 text-sm mb-3">Emergency Status</h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-500">Type:</span>
                                            <span className="font-mono font-bold text-red-600">{selectedSOS.emergencyType}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-500">Status:</span>
                                            <span className="font-mono font-bold text-orange-600">{selectedSOS.status}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-500">Priority:</span>
                                            <span className="font-mono font-bold text-red-600">{selectedSOS.priority}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-500">Time:</span>
                                            <span className="font-mono font-bold text-blue-600">
                                                {Math.round((new Date() - new Date(selectedSOS.createdAt)) / 60000)}m ago
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Emergency Details Panel */}
                    {selectedSOS && (
                        <EmergencyDetails 
                            sos={selectedSOS} 
                            onResolve={handleStatusUpdate}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default SOSAlerts;

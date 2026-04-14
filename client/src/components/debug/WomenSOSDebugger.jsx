import React, { useState, useEffect } from 'react';
import axios from 'axios';

const WomenSOSDebugger = () => {
    const [debugInfo, setDebugInfo] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        debugWomenSOS();
    }, []);

    const debugWomenSOS = async () => {
        try {
            console.log('🔍 Starting Women SOS Debug...');
            
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                console.error('❌ No token found');
                setDebugInfo({ error: 'No authentication token found' });
                setLoading(false);
                return;
            }

            console.log('✅ Token found:', token.substring(0, 20) + '...');

            // Test API endpoints
            const [sosResponse, staffResponse] = await Promise.all([
                axios.get('/api/sos', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('❌ SOS API Error:', err);
                    return { data: [], error: err };
                }),
                axios.get('/api/admin/users/role/RescueTeam', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('❌ Staff API Error:', err);
                    return { data: [], error: err };
                })
            ]);

            console.log('📊 SOS Response:', sosResponse);
            console.log('👮 Staff Response:', staffResponse);

            // Process SOS data
            const allSOS = sosResponse.data || [];
            const allStaff = staffResponse.data || [];

            console.log('📈 Total SOS:', allSOS.length);
            console.log('👮 Total Staff:', allStaff.length);

            // Filter women-related SOS
            const womenSOS = allSOS.filter(sos => {
                const isWomenEmergency = 
                    sos.emergencyType === 'Women Safety' ||
                    sos.emergencyType === 'Harassment' ||
                    sos.emergencyType === 'Domestic Violence' ||
                    sos.emergencyType === 'Crime' && (
                        sos.description?.toLowerCase().includes('women') ||
                        sos.description?.toLowerCase().includes('female') ||
                        sos.description?.toLowerCase().includes('girl') ||
                        sos.description?.toLowerCase().includes('harass') ||
                        sos.description?.toLowerCase().includes('assault')
                    ) ||
                    sos.citizen?.gender === 'Female';
                
                console.log(`🔍 SOS Check: ${sos.emergencyType} - ${sos.citizen?.name} (${sos.citizen?.gender}) - Women: ${isWomenEmergency}`);
                return isWomenEmergency;
            });

            // Filter female staff
            const femaleStaff = allStaff.filter(staff => {
                const isFemale = staff.gender === 'Female';
                console.log(`👮 Staff Check: ${staff.name} (${staff.gender}) - Female: ${isFemale}`);
                return isFemale;
            });

            // Calculate statistics
            const stats = {
                totalSOS: allSOS.length,
                womenSOS: womenSOS.length,
                totalStaff: allStaff.length,
                femaleStaff: femaleStaff.length,
                activeWomenSOS: womenSOS.filter(sos => sos.status === 'Active').length,
                respondingWomenSOS: womenSOS.filter(sos => sos.status === 'Responding').length,
                resolvedWomenSOS: womenSOS.filter(sos => sos.status === 'Resolved').length
            };

            console.log('📊 Statistics:', stats);

            setDebugInfo({
                stats,
                allSOS,
                womenSOS,
                allStaff,
                femaleStaff,
                sosError: sosResponse.error,
                staffError: staffResponse.error
            });

            setLoading(false);
        } catch (error) {
            console.error('❌ Debug Error:', error);
            setDebugInfo({ error: error.message });
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Women SOS Debugger</h2>
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4">Debugging Women SOS data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Women SOS Debugger</h2>
                <p className="text-slate-600">Complete debugging information for Women SOS data</p>
            </div>

            {debugInfo.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <h3 className="text-red-800 font-bold mb-2">Error</h3>
                    <p className="text-red-600">{debugInfo.error}</p>
                </div>
            ) : (
                <>
                    {/* Statistics */}
                    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
                        <h3 className="text-xl font-bold mb-4">📊 Statistics</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-slate-50 p-4 rounded">
                                <div className="text-2xl font-bold text-slate-900">{debugInfo.stats?.totalSOS || 0}</div>
                                <div className="text-sm text-slate-600">Total SOS</div>
                            </div>
                            <div className="bg-pink-50 p-4 rounded">
                                <div className="text-2xl font-bold text-pink-600">{debugInfo.stats?.womenSOS || 0}</div>
                                <div className="text-sm text-pink-600">Women SOS</div>
                            </div>
                            <div className="bg-blue-50 p-4 rounded">
                                <div className="text-2xl font-bold text-blue-600">{debugInfo.stats?.femaleStaff || 0}</div>
                                <div className="text-sm text-blue-600">Female Staff</div>
                            </div>
                            <div className="bg-green-50 p-4 rounded">
                                <div className="text-2xl font-bold text-green-600">{debugInfo.stats?.activeWomenSOS || 0}</div>
                                <div className="text-sm text-green-600">Active Women SOS</div>
                            </div>
                        </div>
                    </div>

                    {/* Women SOS Alerts */}
                    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
                        <h3 className="text-xl font-bold mb-4">👩 Women SOS Alerts</h3>
                        {debugInfo.womenSOS?.length === 0 ? (
                            <p className="text-slate-500">No women-related SOS alerts found</p>
                        ) : (
                            <div className="space-y-3">
                                {debugInfo.womenSOS.map((sos, index) => (
                                    <div key={index} className="border border-slate-200 rounded p-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-bold">{sos.emergencyType}</div>
                                                <div className="text-sm text-slate-600">{sos.description}</div>
                                                <div className="text-sm mt-2">
                                                    <span className="font-medium">Citizen:</span> {sos.citizen?.name} ({sos.citizen?.gender})
                                                </div>
                                                <div className="text-sm">
                                                    <span className="font-medium">Status:</span> {sos.status} | 
                                                    <span className="font-medium"> Priority:</span> {sos.priority}
                                                </div>
                                            </div>
                                            <div className="text-right text-sm text-slate-500">
                                                ID: {sos._id?.slice(-6)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Female Staff */}
                    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
                        <h3 className="text-xl font-bold mb-4">👩‍♀️ Female Staff Members</h3>
                        {debugInfo.femaleStaff?.length === 0 ? (
                            <p className="text-slate-500">No female staff members found</p>
                        ) : (
                            <div className="space-y-3">
                                {debugInfo.femaleStaff.map((staff, index) => (
                                    <div key={index} className="border border-slate-200 rounded p-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-bold">{staff.name}</div>
                                                <div className="text-sm text-slate-600">{staff.email}</div>
                                                <div className="text-sm mt-2">
                                                    <span className="font-medium">City:</span> {staff.city} | 
                                                    <span className="font-medium"> Available:</span> {staff.isAvailable ? 'Yes' : 'No'}
                                                </div>
                                            </div>
                                            <div className="text-right text-sm text-slate-500">
                                                {staff.role}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Raw Data */}
                    <div className="bg-white rounded-lg border border-slate-200 p-6">
                        <h3 className="text-xl font-bold mb-4">🔍 Raw Data</h3>
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-medium mb-2">All SOS Data (First 3):</h4>
                                <pre className="bg-slate-50 p-3 rounded text-xs overflow-auto max-h-40">
                                    {JSON.stringify(debugInfo.allSOS?.slice(0, 3), null, 2)}
                                </pre>
                            </div>
                            <div>
                                <h4 className="font-medium mb-2">All Staff Data (First 3):</h4>
                                <pre className="bg-slate-50 p-3 rounded text-xs overflow-auto max-h-40">
                                    {JSON.stringify(debugInfo.allStaff?.slice(0, 3), null, 2)}
                                </pre>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <div className="mt-6">
                <button
                    onClick={debugWomenSOS}
                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                    🔄 Refresh Data
                </button>
            </div>
        </div>
    );
};

export default WomenSOSDebugger;

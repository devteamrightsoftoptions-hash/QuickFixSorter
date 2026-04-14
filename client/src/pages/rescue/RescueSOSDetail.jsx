
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Phone, MessageSquare, Send, CheckCircle, Navigation, Clock, ShieldAlert } from 'lucide-react';
import MapPlaceholder from '../../components/MapPlaceholder';

const RescueSOSDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [sos, setSos] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chatMessages, setChatMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [statusUpdating, setStatusUpdating] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        fetchSOSDetails();
        const interval = setInterval(fetchSOSDetails, 5000); // Poll for updates
        return () => clearInterval(interval);
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchMessages();
            const chatInterval = setInterval(fetchMessages, 3000);
            return () => clearInterval(chatInterval);
        }
    }, [id]);

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatMessages]);

    const fetchSOSDetails = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get(`/api/sos/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSos(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching SOS details:', error);
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            const response = await axios.get(`/api/chat/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const messages = response.data.map(m => ({
                id: m._id,
                sender: m.sender.name,
                text: m.text,
                self: m.sender._id === userInfo._id || m.sender === userInfo._id,
                time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
            setChatMessages(messages);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSendMessage = async () => {
        if (!messageInput.trim()) return;

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            await axios.post('/api/chat', {
                sosId: id,
                text: messageInput
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessageInput('');
            fetchMessages();
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const updateStatus = async (newStatus) => {
        try {
            setStatusUpdating(true);
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            await axios.put(`/api/sos/${id}/status`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            fetchSOSDetails();
            setStatusUpdating(false);

            if (newStatus === 'Resolved') {
                navigate('/rescue/dashboard');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            setStatusUpdating(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading emergency details...</div>;
    if (!sos) return <div className="p-8 text-center text-red-500">SOS Request not found</div>;

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/rescue/dashboard')} className="p-2 hover:bg-slate-100 rounded-lg">
                        <Navigation className="rotate-180" size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <ShieldAlert className="text-red-600" />
                            Emergency Response #{sos._id.slice(-4)}
                        </h1>
                        <p className="text-slate-500 text-sm">Active Incident • {sos.emergencyType}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    {sos.status !== 'Resolved' && (
                        <button
                            onClick={() => updateStatus('Resolved')}
                            disabled={statusUpdating}
                            className="px-6 py-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-500/30 flex items-center gap-2"
                        >
                            <CheckCircle size={18} /> Mark Resolved
                        </button>
                    )}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-180px)]">
                {/* Left Column - Map & Info */}
                <div className="lg:col-span-2 space-y-6 flex flex-col">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex-1 relative">
                        <MapPlaceholder />
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur p-4 rounded-xl shadow-lg border border-slate-100 max-w-sm">
                            <h3 className="font-bold text-slate-900 mb-1">Incident Location</h3>
                            <p className="text-sm text-slate-600 flex items-start gap-2">
                                <MapPin size={16} className="mt-0.5 shrink-0 text-red-500" />
                                {sos.location?.address || "Coordinates received"}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Citizen Details</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-xl font-bold text-slate-600">
                                    {(sos.callerName || sos.citizen?.name)?.[0] || 'E'}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 text-lg">{sos.callerName || sos.citizen?.name || 'Emergency Caller'}</p>
                                    <p className="text-indigo-600 font-bold flex items-center gap-1.5">
                                        <Phone size={14} /> {sos.phoneNumber || sos.citizen?.phone || 'No Phone'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Incident Info</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Type</span>
                                    <span className="font-bold text-slate-900">{sos.emergencyType}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Reported</span>
                                    <span className="font-bold text-slate-900 flex items-center gap-1">
                                        <Clock size={14} />
                                        {new Date(sos.createdAt).toLocaleTimeString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Chat */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                            <MessageSquare size={18} /> Live Communication
                        </h3>
                        <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-lg animate-pulse">
                            ACTIVE
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                        {chatMessages.length === 0 ? (
                            <div className="text-center text-slate-400 py-10">
                                <p className="text-sm">Start communication with the citizen</p>
                            </div>
                        ) : (
                            chatMessages.map(msg => (
                                <div key={msg.id} className={`flex flex-col ${msg.self ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.self
                                            ? 'bg-slate-900 text-white rounded-tr-none'
                                            : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
                                        }`}>
                                        <p>{msg.text}</p>
                                    </div>
                                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                                        {msg.sender} • {msg.time}
                                    </span>
                                </div>
                            ))
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-slate-100">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Type update or instruction..."
                                className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm transition-colors"
                            />
                            <button
                                onClick={handleSendMessage}
                                disabled={!messageInput.trim()}
                                className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-500/20"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RescueSOSDetail;

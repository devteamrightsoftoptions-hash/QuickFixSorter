import React, { useState, useEffect } from 'react';
import { Phone, Plus, Edit, Trash2, Shield, AlertTriangle, Ambulance, Flame, Users, HelpCircle, X } from 'lucide-react';
import axios from 'axios';

const EmergencyContactsManagement = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingContact, setEditingContact] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        number: '',
        description: '',
        type: 'Other'
    });

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/emergency-contacts', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setContacts(response.data);
        } catch (error) {
            console.error('Error fetching emergency contacts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (editingContact) {
                await axios.put(`/api/emergency-contacts/${editingContact._id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/emergency-contacts', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            setShowModal(false);
            setEditingContact(null);
            setFormData({ name: '', number: '', description: '', type: 'Other' });
            fetchContacts();
        } catch (error) {
            console.error('Error saving emergency contact:', error);
        }
    };

    const handleEdit = (contact) => {
        setEditingContact(contact);
        setFormData({
            name: contact.name,
            number: contact.number,
            description: contact.description || '',
            type: contact.type
        });
        setShowModal(true);
    };

    const handleDelete = async (contactId) => {
        if (window.confirm('Are you sure you want to delete this emergency contact?')) {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;

                await axios.delete(`/api/emergency-contacts/${contactId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchContacts();
            } catch (error) {
                console.error('Error deleting emergency contact:', error);
            }
        }
    };

    const getIconForType = (type) => {
        switch (type) {
            case 'Police': return <Shield size={20} className="text-blue-600" />;
            case 'Ambulance': return <Ambulance size={20} className="text-red-600" />;
            case 'Fire': return <Flame size={20} className="text-orange-600" />;
            case 'Helpline': return <HelpCircle size={20} className="text-purple-600" />;
            default: return <Phone size={20} className="text-slate-600" />;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'Police': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'Ambulance': return 'bg-red-50 text-red-700 border-red-200';
            case 'Fire': return 'bg-orange-50 text-orange-700 border-orange-200';
            case 'Helpline': return 'bg-purple-50 text-purple-700 border-purple-200';
            default: return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Emergency Contacts</h1>
                    <p className="text-slate-500 mt-1">Manage emergency contact numbers for citizens</p>
                </div>
                <button
                    onClick={() => {
                        setEditingContact(null);
                        setFormData({ name: '', number: '', description: '', type: 'Other' });
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    Add Contact
                </button>
            </header>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="p-6">
                    <h2 className="text-xl font-bold text-slate-900 mb-4">Emergency Contact List</h2>
                    
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : contacts.length === 0 ? (
                        <div className="text-center py-12">
                            <Phone size={48} className="text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">No emergency contacts found</p>
                            <button
                                onClick={() => setShowModal(true)}
                                className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                                Add your first emergency contact
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {contacts.map((contact) => (
                                <div key={contact._id} className="bg-white border border-slate-200 rounded-xl hover:shadow-lg transition-all duration-200 overflow-hidden group">
                                    {/* Card Header */}
                                    <div className={`p-4 ${getTypeColor(contact.type)} border-b`}>
                                        <div className="flex items-center justify-between">
                                            <div className="p-2 bg-white/80 rounded-lg">
                                                {getIconForType(contact.type)}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => handleEdit(contact)}
                                                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(contact._id)}
                                                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-white mt-3 text-lg">{contact.name}</h3>
                                        <span className="inline-block px-2 py-1 bg-white/20 text-white text-xs font-medium rounded-full mt-2">
                                            {contact.type}
                                        </span>
                                    </div>
                                    
                                    {/* Card Body */}
                                    <div className="p-4">
                                        <p className="text-sm text-slate-600 mb-4 line-clamp-2">{contact.description}</p>
                                        
                                        {/* Phone Number */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Phone size={16} className="text-slate-400" />
                                                <a 
                                                    href={`tel:${contact.number}`} 
                                                    className="text-indigo-600 hover:text-indigo-700 font-bold text-lg hover:underline"
                                                >
                                                    {contact.number}
                                                </a>
                                            </div>
                                            
                                            {/* Quick Call Button */}
                                            <a
                                                href={`tel:${contact.number}`}
                                                className="p-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors group-hover:scale-105 transform"
                                                title="Call Now"
                                            >
                                                <Phone size={16} />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingContact ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Contact Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g., Police Emergency"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={formData.number}
                                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g., 100, 911, 108"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Type *
                                </label>
                                <select
                                    required
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="Police">Police</option>
                                    <option value="Ambulance">Ambulance</option>
                                    <option value="Fire">Fire</option>
                                    <option value="Helpline">Helpline</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    rows="3"
                                    placeholder="Brief description of this emergency service"
                                ></textarea>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    {editingContact ? 'Update Contact' : 'Add Contact'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmergencyContactsManagement;

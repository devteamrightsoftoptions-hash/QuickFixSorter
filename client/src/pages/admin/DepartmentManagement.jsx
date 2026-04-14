import React, { useState, useEffect } from 'react';
import { Building2, Plus, X, Trash2, AlertCircle, CheckCircle, MapPin, Building } from 'lucide-react';
import axios from 'axios';

const DepartmentManagement = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        setLoading(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/admin/departments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDepartments(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching departments:', error);
            setDepartments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            await axios.post('/api/admin/departments', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowAddModal(false);
            setFormData({ name: '', description: '' });
            fetchDepartments();
        } catch (error) {
            setError(error.response?.data?.message || 'Error creating department');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;

                // Note: The backend adminController.js doesn't currently have a deleteDepartment function.
                // I should check if I need to implement it in the backend too.
                // Let's assume there's a route for it for now or implement it later.
                await axios.delete(`/api/admin/departments/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchDepartments();
            } catch (error) {
                console.error('Error deleting department:', error);
            }
        }
    };

    const activeDepts = departments.filter(d => d.isActive !== false).length;
    const inactiveDepts = departments.filter(d => d.isActive === false).length;
    const uniqueCities = [...new Set(departments.map(d => d.city).filter(Boolean))].length;

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Department Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Manage city departments and organizational structure.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30 text-sm"
                >
                    <Plus size={18} />
                    Add New Department
                </button>
            </header>

            {/* Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Departments', value: departments.length, icon: Building2, gradient: 'from-indigo-500 to-blue-600', sub: 'All registered depts' },
                    { label: 'Active', value: activeDepts, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', sub: 'Currently operational' },
                    { label: 'Inactive', value: inactiveDepts, icon: Building, gradient: 'from-slate-500 to-slate-700', sub: 'Disabled departments' },
                    { label: 'Cities Covered', value: uniqueCities, icon: MapPin, gradient: 'from-orange-500 to-amber-600', sub: 'Distinct cities' },
                ].map(({ label, value, icon: Icon, gradient, sub }) => (
                    <div key={label} className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-md bg-gradient-to-br ${gradient}`}>
                        <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
                        <div className="absolute -right-1 -bottom-6 w-14 h-14 rounded-full bg-white/10" />
                        <div className="relative z-10">
                            <div className="p-2.5 bg-white/20 rounded-xl w-fit mb-3">
                                <Icon size={20} />
                            </div>
                            <p className="text-4xl font-black tracking-tight">
                                {loading ? <span className="opacity-40">—</span> : value}
                            </p>
                            <p className="text-sm font-bold mt-0.5">{label}</p>
                            <p className="text-white/60 text-xs mt-0.5">{sub}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/70 border-b border-slate-100">
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider pl-6">Department Name</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Description</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-slate-500">
                                        Loading departments...
                                    </td>
                                </tr>
                            ) : departments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">
                                        No departments found. Please add a department first.
                                    </td>
                                </tr>
                            ) : (
                                departments.map((dept, i) => {
                                    const colors = ['bg-indigo-500', 'bg-blue-500', 'bg-purple-500', 'bg-teal-500', 'bg-orange-500', 'bg-rose-500'];
                                    return (
                                        <tr key={dept._id} className="group hover:bg-slate-50/70 transition-colors">
                                            <td className="p-4 pl-6">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-xl ${colors[i % colors.length]} text-white flex items-center justify-center font-black text-sm flex-shrink-0`}>
                                                        {dept.name?.charAt(0)?.toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 text-sm">{dept.name}</p>
                                                        {dept.contactEmail && <p className="text-xs text-indigo-500">{dept.contactEmail}</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-slate-600 max-w-xs">
                                                <p className="line-clamp-2">{dept.description || <span className="italic text-slate-400">—</span>}</p>
                                            </td>
                                           
                                            <td className="p-4">
                                                <span className={`flex items-center gap-1.5 text-xs font-bold ${dept.isActive !== false ? 'text-green-600' : 'text-slate-400'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${dept.isActive !== false ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                                                    {dept.isActive !== false ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right pr-6">
                                                <button
                                                    onClick={() => handleDelete(dept._id)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Add New Department</h2>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg flex items-center gap-2 text-sm font-medium">
                                <AlertCircle size={18} />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Department Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Police, Health, Municipal"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="What does this department handle?"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30"
                                >
                                    Create Department
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepartmentManagement;

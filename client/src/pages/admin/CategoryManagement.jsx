import React, { useState, useEffect } from 'react';
import { Tag, Plus, X, Trash2, AlertCircle, Edit2, FileText, AlertTriangle, Layers, CheckCircle, Building2 } from 'lucide-react';
import axios from 'axios';

const CategoryManagement = () => {
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        type: 'Complaint',
        department: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchCategories();
        fetchDepartments();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            const response = await axios.get('/api/admin/categories', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCategories(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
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
        }
    };

    const handleEdit = (category) => {
        setIsEditing(true);
        setEditingId(category._id);
        setFormData({
            name: category.name,
            description: category.description,
            type: category.type,
            department: category.department?._id || ''
        });
        setShowAddModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                setError('You must be logged in to perform this action');
                setSubmitting(false);
                return;
            }

            console.log('Submitting category:', formData);

            console.log('Submitting category:', formData);

            if (isEditing) {
                await axios.put(`/api/admin/categories/${editingId}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                setSuccess('Category updated successfully!');
            } else {
                const response = await axios.post('/api/admin/categories', formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                console.log('Category created:', response.data);
                setSuccess('Category created successfully!');
            }

            setShowAddModal(false);
            setFormData({ name: '', description: '', type: 'Complaint', department: '' });
            setIsEditing(false);
            setEditingId(null);
            fetchCategories();
        } catch (error) {
            console.error('Error creating category:', error);
            const errorMessage = error.response?.data?.message ||
                error.message ||
                'Failed to create category. Please try again.';
            setError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const token = userInfo.token;

                await axios.delete(`/api/admin/categories/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchCategories();
            } catch (error) {
                console.error('Error deleting category:', error);
            }
        }
    };

    const totalCategories = categories.length;
    const complaintTypeCount = categories.filter(c => c.type === 'Complaint').length;
    const sosTypeCount = categories.filter(c => c.type === 'SOS').length;
    const bothTypeCount = categories.filter(c => c.type === 'Both').length;
    const activeCount = categories.filter(c => c.isActive !== false).length;

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Category Management</h1>
                    <p className="text-slate-500 mt-1 text-sm">Manage categories for complaints and emergency SOS alerts.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30 text-sm"
                >
                    <Plus size={18} />
                    Add New Category
                </button>
            </header>

            {/* Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Categories', value: totalCategories, icon: Layers, gradient: 'from-indigo-500 to-violet-600', sub: 'All registered' },
                    { label: 'Complaint Type', value: complaintTypeCount, icon: FileText, gradient: 'from-blue-500 to-indigo-600', sub: 'Linked to complaints' },
                    { label: 'SOS Emergency', value: sosTypeCount, icon: AlertTriangle, gradient: 'from-red-500 to-rose-600', sub: 'Emergency alerts' },
                    { label: 'Active', value: activeCount, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', sub: 'Currently enabled' },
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
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider pl-6">Category Name</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Type</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Department</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Description</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">
                                        Loading categories...
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">
                                        No categories found. Create one to get started.
                                    </td>
                                </tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr key={cat._id} className="group hover:bg-slate-50 transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                    <Tag size={20} />
                                                </div>
                                                <p className="font-bold text-slate-900 text-sm">{cat.name}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${cat.type === 'Complaint' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                cat.type === 'SOS' ? 'bg-red-50 text-red-700 border-red-100' :
                                                    'bg-purple-50 text-purple-700 border-purple-100'
                                                }`}>
                                                {cat.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-slate-600">
                                            {cat.department?.name || <span className="text-slate-400 italic">Not Assigned</span>}
                                        </td>
                                        <td className="p-4 text-sm text-slate-600">
                                            {cat.description || '-'}
                                        </td>
                                        <td className="p-4">
                                            <span className={`flex items-center gap-1.5 text-xs font-bold ${cat.isActive !== false ? 'text-green-600' : 'text-slate-400'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${cat.isActive !== false ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                                                {cat.isActive !== false ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(cat)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 rounded-lg transition-all"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cat._id)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Edit Category' : 'Add New Category'}</h2>
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setIsEditing(false);
                                    setFormData({ name: '', description: '', type: 'Complaint', department: '' });
                                    setEditingId(null);
                                }}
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

                        {success && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-100 text-green-600 rounded-lg flex items-center gap-2 text-sm font-medium">
                                <AlertCircle size={18} />
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Road Issue, Medical Emergency"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Category Type
                                </label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                >
                                    <option value="Complaint">Complaint</option>
                                    <option value="SOS">Emergency SOS</option>
                                    <option value="Both">Both</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Assigned Department <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => (
                                        <option key={dept._id} value={dept._id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows="3"
                                    placeholder="Brief description of this category"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setIsEditing(false);
                                        setFormData({ name: '', description: '', type: 'Complaint', department: '' });
                                        setEditingId(null);
                                    }}
                                    className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Category' : 'Create Category')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CategoryManagement;

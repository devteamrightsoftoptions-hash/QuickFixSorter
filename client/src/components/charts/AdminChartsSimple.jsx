// ADMIN CHARTS COMPONENT - Simple Version (No Chart.js dependency yet)
// =================================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminCharts = () => {
    const [loading, setLoading] = useState(true);
    const [chartData, setChartData] = useState({
        monthlyComplaints: null,
        departmentCategoryComplaints: null,
        locationComplaints: null,
        womenSOSData: null,
        sosDistribution: null
    });

    useEffect(() => {
        fetchAllChartData();
    }, []);

    const fetchAllChartData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                console.error('No authentication token found');
                setLoading(false);
                return;
            }

            console.log('📊 Fetching chart data...');

            // Fetch all chart data
            const [
                monthlyResponse,
                departmentCategoryResponse,
                locationResponse,
                womenSOSResponse,
                sosDistributionResponse
            ] = await Promise.all([
                axios.get('/api/admin/charts/complaints-monthly', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching monthly complaints:', err);
                    return { data: { labels: [], data: [] } };
                }),
                axios.get('/api/admin/charts/complaints-department-category', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching department/category complaints:', err);
                    return { data: { departments: { labels: [], data: [] }, categories: { labels: [], data: [] } } };
                }),
                axios.get('/api/admin/charts/complaints-location', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching location complaints:', err);
                    return { data: { labels: [], data: [] } };
                }),
                axios.get('/api/admin/charts/women-sos', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching women SOS data:', err);
                    return { data: { radarLabels: [], radarData: [] } };
                }),
                axios.get('/api/admin/charts/sos-distribution', {
                    headers: { Authorization: `Bearer ${token}` }
                }).catch(err => {
                    console.error('Error fetching SOS distribution:', err);
                    return { data: { scatter: { data: [] } } };
                })
            ]);

            console.log('📈 Chart data fetched successfully');

            setChartData({
                monthlyComplaints: monthlyResponse.data,
                departmentCategoryComplaints: departmentCategoryResponse.data,
                locationComplaints: locationResponse.data,
                womenSOSData: womenSOSResponse.data,
                sosDistribution: sosDistributionResponse.data
            });

            setLoading(false);
        } catch (error) {
            console.error('Error fetching chart data:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6 p-6">
                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Analytics & Reports</h2>
                    <p className="text-slate-600">Comprehensive dashboard analytics and insights</p>
                </div>
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4">Loading analytics data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Analytics & Reports</h2>
                <p className="text-slate-600">Comprehensive dashboard analytics and insights</p>
            </div>

            {/* Chart.js Installation Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-bold text-yellow-800 mb-2">📊 Chart.js Installation Required</h3>
                <p className="text-yellow-700 mb-4">
                    To view interactive charts, please install Chart.js dependencies:
                </p>
                <div className="bg-yellow-100 rounded p-4 font-mono text-sm">
                    <div className="mb-2">npm install chart.js react-chartjs-2</div>
                    <div>or</div>
                    <div>yarn add chart.js react-chartjs-2</div>
                </div>
            </div>

            {/* Data Preview - Line Chart */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">📈 Monthly Complaints Trend</h3>
                {chartData.monthlyComplaints && (
                    <div className="space-y-2">
                        <div className="text-sm text-slate-600">Last 12 months data:</div>
                        <div className="grid grid-cols-6 gap-2">
                            {chartData.monthlyComplaints.labels.map((month, index) => (
                                <div key={index} className="text-center">
                                    <div className="text-xs text-slate-500">{month}</div>
                                    <div className="text-sm font-bold text-indigo-600">
                                        {chartData.monthlyComplaints.data[index] || 0}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Data Preview - Department vs Category */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">📊 Department vs Category Complaints</h3>
                {chartData.departmentCategoryComplaints && (
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-medium text-slate-700 mb-2">Department-wise</h4>
                            <div className="space-y-2">
                                {chartData.departmentCategoryComplaints.departments.labels.map((dept, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <span>{dept}</span>
                                        <span className="font-bold text-blue-600">
                                            {chartData.departmentCategoryComplaints.departments.data[index] || 0}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-slate-700 mb-2">Category-wise</h4>
                            <div className="space-y-2">
                                {chartData.departmentCategoryComplaints.categories.labels.map((cat, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <span>{cat}</span>
                                        <span className="font-bold text-pink-600">
                                            {chartData.departmentCategoryComplaints.categories.data[index] || 0}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Data Preview - Location-wise */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">🎯 Complaints by Location</h3>
                {chartData.locationComplaints && (
                    <div className="grid grid-cols-5 gap-2">
                        {chartData.locationComplaints.labels.map((location, index) => (
                            <div key={index} className="text-center">
                                <div className="text-xs text-slate-500 truncate">{location}</div>
                                <div className="text-sm font-bold text-green-600">
                                    {chartData.locationComplaints.data[index] || 0}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Data Preview - Women Safety SOS */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">🕸️ Women Safety SOS Analysis</h3>
                {chartData.womenSOSData && (
                    <div className="space-y-4">
                        <div className="text-sm text-slate-600">
                            Total Women SOS: <span className="font-bold text-pink-600">{chartData.womenSOSData.total || 0}</span>
                        </div>
                        {chartData.womenSOSData.emergencyTypes && (
                            <div>
                                <h4 className="font-medium text-slate-700 mb-2">Emergency Types:</h4>
                                <div className="space-y-1">
                                    {Object.entries(chartData.womenSOSData.emergencyTypes).map(([type, count]) => (
                                        <div key={type} className="flex justify-between text-sm">
                                            <span>{type}</span>
                                            <span className="font-bold text-pink-600">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Data Preview - SOS Distribution */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">⚡ SOS Distribution</h3>
                {chartData.sosDistribution && (
                    <div className="space-y-4">
                        <div className="text-sm text-slate-600">
                            Total SOS Cases: <span className="font-bold text-indigo-600">{chartData.sosDistribution.totalSOS || 0}</span>
                        </div>
                        {chartData.sosDistribution.priority && (
                            <div>
                                <h4 className="font-medium text-slate-700 mb-2">Priority Distribution:</h4>
                                <div className="space-y-1">
                                    {Object.entries(chartData.sosDistribution.priority).map(([priority, count]) => (
                                        <div key={priority} className="flex justify-between text-sm">
                                            <span>{priority}</span>
                                            <span className="font-bold text-indigo-600">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Refresh Button */}
            <div className="flex justify-center">
                <button
                    onClick={fetchAllChartData}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-medium"
                >
                    🔄 Refresh Analytics
                </button>
            </div>
        </div>
    );
};

export default AdminCharts;

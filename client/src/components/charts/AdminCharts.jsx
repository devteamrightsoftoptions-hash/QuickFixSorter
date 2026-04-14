// ADMIN CHARTS COMPONENT - Comprehensive Dashboard Analytics
// =========================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    ArcElement,
    Filler
} from 'chart.js';
import {
    Line,
    Bar,
    PolarArea,
    Radar,
    Scatter
} from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    ArcElement,
    Filler
);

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

    // Chart configurations
    const lineChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Monthly Complaints Trend',
                font: { size: 16 }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Number of Complaints'
                }
            }
        }
    };

    const mixedChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Department vs Category Complaints',
                font: { size: 16 }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Number of Complaints'
                }
            }
        }
    };

    const polarAreaOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right',
            },
            title: {
                display: true,
                text: 'Complaints by Location',
                font: { size: 16 }
            }
        }
    };

    const radarChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Women Safety SOS Analysis',
                font: { size: 16 }
            }
        },
        scales: {
            r: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Count'
                }
            }
        }
    };

    const scatterChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'SOS Cases Distribution (Time vs Frequency)',
                font: { size: 16 }
            }
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Time (24-hour format)'
                },
                min: 0,
                max: 24
            },
            y: {
                title: {
                    display: true,
                    text: 'Case Sequence'
                },
                beginAtZero: true
            }
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Analytics & Reports</h2>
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

            {/* Line Chart - Monthly Complaints */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                {chartData.monthlyComplaints && (
                    <Line
                        data={{
                            labels: chartData.monthlyComplaints.labels,
                            datasets: [
                                {
                                    label: 'Monthly Complaints',
                                    data: chartData.monthlyComplaints.data,
                                    borderColor: 'rgb(75, 192, 192)',
                                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                                    tension: 0.1
                                }
                            ]
                        }}
                        options={lineChartOptions}
                    />
                )}
            </div>

            {/* Mixed Chart - Department vs Category */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                {chartData.departmentCategoryComplaints && (
                    <Bar
                        data={{
                            labels: chartData.departmentCategoryComplaints.departments.labels,
                            datasets: [
                                {
                                    label: 'Department-wise',
                                    data: chartData.departmentCategoryComplaints.departments.data,
                                    backgroundColor: 'rgba(54, 162, 235, 0.8)',
                                    borderColor: 'rgba(54, 162, 235, 1)',
                                    borderWidth: 1
                                },
                                {
                                    label: 'Category-wise',
                                    data: chartData.departmentCategoryComplaints.categories.data,
                                    backgroundColor: 'rgba(255, 99, 132, 0.8)',
                                    borderColor: 'rgba(255, 99, 132, 1)',
                                    borderWidth: 1
                                }
                            ]
                        }}
                        options={mixedChartOptions}
                    />
                )}
            </div>

            {/* Polar Area Chart - Location-wise Complaints */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                {chartData.locationComplaints && (
                    <PolarArea
                        data={{
                            labels: chartData.locationComplaints.labels,
                            datasets: [
                                {
                                    label: 'Complaints by Location',
                                    data: chartData.locationComplaints.data,
                                    backgroundColor: [
                                        'rgba(255, 99, 132, 0.5)',
                                        'rgba(54, 162, 235, 0.5)',
                                        'rgba(255, 206, 86, 0.5)',
                                        'rgba(75, 192, 192, 0.5)',
                                        'rgba(153, 102, 255, 0.5)',
                                        'rgba(255, 159, 64, 0.5)',
                                        'rgba(199, 199, 199, 0.5)',
                                        'rgba(83, 102, 255, 0.5)',
                                        'rgba(255, 99, 255, 0.5)',
                                        'rgba(99, 255, 132, 0.5)'
                                    ],
                                    borderColor: [
                                        'rgba(255, 99, 132, 1)',
                                        'rgba(54, 162, 235, 1)',
                                        'rgba(255, 206, 86, 1)',
                                        'rgba(75, 192, 192, 1)',
                                        'rgba(153, 102, 255, 1)',
                                        'rgba(255, 159, 64, 1)',
                                        'rgba(199, 199, 199, 1)',
                                        'rgba(83, 102, 255, 1)',
                                        'rgba(255, 99, 255, 1)',
                                        'rgba(99, 255, 132, 1)'
                                    ],
                                    borderWidth: 1
                                }
                            ]
                        }}
                        options={polarAreaOptions}
                    />
                )}
            </div>

            {/* Radar Chart - Women Safety SOS */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                {chartData.womenSOSData && (
                    <Radar
                        data={{
                            labels: chartData.womenSOSData.radarLabels,
                            datasets: [
                                {
                                    label: 'Women Safety SOS',
                                    data: chartData.womenSOSData.radarData,
                                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                                    borderColor: 'rgba(255, 99, 132, 1)',
                                    pointBackgroundColor: 'rgba(255, 99, 132, 1)',
                                    pointBorderColor: '#fff',
                                    pointHoverBackgroundColor: '#fff',
                                    pointHoverBorderColor: 'rgba(255, 99, 132, 1)'
                                }
                            ]
                        }}
                        options={radarChartOptions}
                    />
                )}
            </div>

            {/* Scatter Chart - SOS Distribution */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
                {chartData.sosDistribution && (
                    <Scatter
                        data={{
                            datasets: [
                                {
                                    label: 'SOS Cases',
                                    data: chartData.sosDistribution.scatter.data,
                                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                                    borderColor: 'rgba(75, 192, 192, 1)'
                                }
                            ]
                        }}
                        options={scatterChartOptions}
                    />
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

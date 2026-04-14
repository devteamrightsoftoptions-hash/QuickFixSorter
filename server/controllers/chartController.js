// CHART DATA CONTROLLER - Backend API endpoints for charts
// =================================================

const Complaint = require('../models/Complaint');
const SOS = require('../models/SOS');
const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');

// @desc    Get monthly complaint statistics
// @route   GET /api/admin/charts/complaints-monthly
// @access  Private/Admin
const getMonthlyComplaints = async (req, res) => {
    try {
        console.log('[getMonthlyComplaints] Starting...');
        
        // Get monthly complaint counts for the last 12 months
        const monthlyData = await Complaint.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(new Date().setMonth(new Date().getMonth() - 12))
                    }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        // Format data for Chart.js
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const last12Months = [];
        const complaintCounts = [];
        
        // Generate last 12 months
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            last12Months.push(months[date.getMonth()]);
            
            const monthData = monthlyData.find(item => 
                item._id.year === date.getFullYear() && 
                item._id.month === date.getMonth() + 1
            );
            complaintCounts.push(monthData ? monthData.count : 0);
        }

        console.log('[getMonthlyComplaints] Response:', { last12Months, complaintCounts });
        res.json({
            labels: last12Months,
            data: complaintCounts
        });
    } catch (error) {
        console.error('[getMonthlyComplaints] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get department-wise and category-wise complaints
// @route   GET /api/admin/charts/complaints-department-category
// @access  Private/Admin
const getDepartmentCategoryComplaints = async (req, res) => {
    try {
        console.log('[getDepartmentCategoryComplaints] Starting...');
        
        // Get department-wise complaints
        const departmentData = await Complaint.aggregate([
            {
                $match: { department: { $exists: true, $ne: null } }
            },
            {
                $lookup: {
                    from: 'departments',
                    localField: 'department',
                    foreignField: '_id',
                    as: 'deptInfo'
                }
            },
            {
                $unwind: '$deptInfo'
            },
            {
                $group: {
                    _id: '$deptInfo.name',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Get category-wise complaints
        const categoryData = await Complaint.aggregate([
            {
                $match: { category: { $exists: true, $ne: null } }
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    as: 'catInfo'
                }
            },
            {
                $unwind: '$catInfo'
            },
            {
                $group: {
                    _id: '$catInfo.name',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Get all departments and categories for complete data
        const allDepartments = await Department.find().select('name');
        const allCategories = await Category.find().select('name');

        // Format data for Chart.js
        const departmentLabels = allDepartments.map(dept => dept.name);
        const departmentCounts = departmentLabels.map(deptName => {
            const found = departmentData.find(item => item._id === deptName);
            return found ? found.count : 0;
        });

        const categoryLabels = allCategories.map(cat => cat.name);
        const categoryCounts = categoryLabels.map(catName => {
            const found = categoryData.find(item => item._id === catName);
            return found ? found.count : 0;
        });

        console.log('[getDepartmentCategoryComplaints] Response:', {
            departments: { labels: departmentLabels, data: departmentCounts },
            categories: { labels: categoryLabels, data: categoryCounts }
        });

        res.json({
            departments: {
                labels: departmentLabels,
                data: departmentCounts
            },
            categories: {
                labels: categoryLabels,
                data: categoryCounts
            }
        });
    } catch (error) {
        console.error('[getDepartmentCategoryComplaints] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get location-wise complaints
// @route   GET /api/admin/charts/complaints-location
// @access  Private/Admin
const getLocationComplaints = async (req, res) => {
    try {
        console.log('[getLocationComplaints] Starting...');
        
        // Get location-wise complaints
        const locationData = await Complaint.aggregate([
            {
                $match: { city: { $exists: true, $ne: null } }
            },
            {
                $group: {
                    _id: '$city',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            },
            {
                $limit: 10 // Top 10 cities
            }
        ]);

        // Format data for Chart.js
        const locationLabels = locationData.map(item => item._id);
        const locationCounts = locationData.map(item => item.count);

        console.log('[getLocationComplaints] Response:', { locationLabels, locationCounts });
        res.json({
            labels: locationLabels,
            data: locationCounts
        });
    } catch (error) {
        console.error('[getLocationComplaints] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get women safety SOS data
// @route   GET /api/admin/charts/women-sos
// @access  Private/Admin
const getWomenSOSData = async (req, res) => {
    try {
        console.log('[getWomenSOSData] Starting...');
        
        // Get all SOS with populated data
        const allSOS = await SOS.find()
            .populate('citizen', 'name gender')
            .sort({ createdAt: -1 });

        // Filter for women-related SOS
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
            
            return isWomenEmergency;
        });

        // Get statistics by emergency type
        const emergencyTypeStats = {};
        womenSOS.forEach(sos => {
            emergencyTypeStats[sos.emergencyType] = (emergencyTypeStats[sos.emergencyType] || 0) + 1;
        });

        // Get statistics by status
        const statusStats = {};
        womenSOS.forEach(sos => {
            statusStats[sos.status] = (statusStats[sos.status] || 0) + 1;
        });

        // Get statistics by priority
        const priorityStats = {};
        womenSOS.forEach(sos => {
            priorityStats[sos.priority] = (priorityStats[sos.priority] || 0) + 1;
        });

        // Get monthly data
        const monthlyData = await SOS.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
                    }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        // Format for radar chart
        const radarLabels = Object.keys(emergencyTypeStats);
        const radarData = Object.values(emergencyTypeStats);

        console.log('[getWomenSOSData] Response:', {
            total: womenSOS.length,
            emergencyTypes: emergencyTypeStats,
            status: statusStats,
            priority: priorityStats,
            radarLabels,
            radarData
        });

        res.json({
            total: womenSOS.length,
            emergencyTypes: emergencyTypeStats,
            status: statusStats,
            priority: priorityStats,
            radarLabels,
            radarData,
            monthlyData
        });
    } catch (error) {
        console.error('[getWomenSOSData] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get SOS distribution data
// @route   GET /api/admin/charts/sos-distribution
// @access  Private/Admin
const getSOSDistribution = async (req, res) => {
    try {
        console.log('[getSOSDistribution] Starting...');
        
        // Get all SOS with populated data
        const allSOS = await SOS.find()
            .populate('citizen', 'name gender city')
            .sort({ createdAt: -1 });

        // Time-based distribution (hour of day)
        const hourlyData = Array(24).fill(0);
        allSOS.forEach(sos => {
            const hour = new Date(sos.createdAt).getHours();
            hourlyData[hour]++;
        });

        // Day-based distribution (day of week)
        const dailyData = Array(7).fill(0);
        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        allSOS.forEach(sos => {
            const day = new Date(sos.createdAt).getDay();
            dailyData[day]++;
        });

        // Priority distribution
        const priorityData = {};
        allSOS.forEach(sos => {
            priorityData[sos.priority] = (priorityData[sos.priority] || 0) + 1;
        });

        // Status distribution
        const statusData = {};
        allSOS.forEach(sos => {
            statusData[sos.status] = (statusData[sos.status] || 0) + 1;
        });

        // Create scatter plot data (time vs frequency)
        const scatterData = allSOS.map((sos, index) => ({
            x: new Date(sos.createdAt).getHours() + (new Date(sos.createdAt).getMinutes() / 60),
            y: index + 1, // Sequential number
            emergencyType: sos.emergencyType,
            priority: sos.priority
        }));

        // Location-based scatter data
        const locationScatterData = allSOS
            .filter(sos => sos.location && sos.location.coordinates)
            .map(sos => ({
                x: sos.location.coordinates.lng || sos.location.coordinates[0],
                y: sos.location.coordinates.lat || sos.location.coordinates[1],
                emergencyType: sos.emergencyType,
                priority: sos.priority
            }));

        console.log('[getSOSDistribution] Response:', {
            totalSOS: allSOS.length,
            hourlyData,
            dailyData,
            priorityData,
            statusData,
            scatterData: scatterData.length,
            locationScatterData: locationScatterData.length
        });

        res.json({
            totalSOS: allSOS.length,
            hourly: {
                labels: Array.from({length: 24}, (_, i) => `${i}:00`),
                data: hourlyData
            },
            daily: {
                labels: dayLabels,
                data: dailyData
            },
            priority: priorityData,
            status: statusData,
            scatter: {
                data: scatterData
            },
            locationScatter: {
                data: locationScatterData
            }
        });
    } catch (error) {
        console.error('[getSOSDistribution] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMonthlyComplaints,
    getDepartmentCategoryComplaints,
    getLocationComplaints,
    getWomenSOSData,
    getSOSDistribution
};

const User = require('../models/User');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const SOS = require('../models/SOS');
const Category = require('../models/Category');


const getAllUsers = async (req, res) => {
    try {
        const { role } = req.query;
        let query = {};


        if (role) {
            query.role = role;
        }

        const users = await User.find(query)
            .select('-password')
            .populate('department', 'name')
            .sort({ createdAt: -1 });

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const createUser = async (req, res) => {
    try {
        let { name, email, password, role, phone, department, city, latitude, longitude } = req.body;

        console.log(`[Admin] Creating user - Name: ${name}, Role: ${role}, Department: '${department}'`);

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const departmentId = (department && department.trim() !== "") ? department : undefined;
        let selectedCity = city || 'Delhi';
        let userCoordinates = [0, 0];

        const isResponder = role === 'RescueTeam' || role === 'Officer';

        const hasCoords = latitude && latitude.toString().trim() !== '' && longitude && longitude.toString().trim() !== '';

        if (isResponder && hasCoords) {
            try {
                const axios = require('axios');
                const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`, {
                    headers: { 'User-Agent': 'Women-Safety-SOS-App/1.0' }
                });
                if (response.data && response.data.address) {
                    const addressObj = response.data.address;
                    selectedCity = addressObj.city || addressObj.town || addressObj.village || addressObj.county || addressObj.state_district || 'Unknown';
                    console.log(`[Admin] Successfully matched coordinates back to city: ${selectedCity}`);
                }
                userCoordinates = [parseFloat(longitude), parseFloat(latitude)];
            } catch (err) {
                console.error('[Admin] Reverse geocoding error', err.message);
                selectedCity = 'Unknown';
                userCoordinates = [parseFloat(longitude), parseFloat(latitude)];
            }
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
            phone,
            city: selectedCity,
            department: departmentId,
            location: {
                type: 'Point',
                coordinates: userCoordinates
            }
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            city: user.city,
            department: user.department,
            location: user.location
        });
    } catch (error) {
        console.error('[Admin] Error creating user:', error);
        res.status(500).json({ message: error.message });
    }
};


const updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (req.body.department === "") {
            req.body.department = undefined;
            user.department = undefined; // Explicitly unset if sending empty string
        }

        const isResponder = user.role === 'RescueTeam' || user.role === 'Officer' || req.body.role === 'RescueTeam' || req.body.role === 'Officer';
        const hasCoords = req.body.latitude && req.body.latitude.toString().trim() !== '' && req.body.longitude && req.body.longitude.toString().trim() !== '';

        if (hasCoords && isResponder) {
            try {
                const axios = require('axios');
                const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${req.body.latitude}&lon=${req.body.longitude}&format=json`, {
                    headers: { 'User-Agent': 'Women-Safety-SOS-App/1.0' }
                });
                if (response.data && response.data.address) {
                    const addressObj = response.data.address;
                    req.body.city = addressObj.city || addressObj.town || addressObj.village || addressObj.county || addressObj.state_district || 'Unknown';
                }
                req.body.location = {
                    type: 'Point',
                    coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)]
                };
            } catch (err) {
                console.error('[Admin] Geocoding error for coordinate update', err.message);
                req.body.location = {
                    type: 'Point',
                    coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)]
                };
            }
        }

        Object.assign(user, req.body);
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            city: user.city,
            department: user.department,
            location: user.location
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await User.deleteOne({ _id: req.params.id });
        res.json({ message: 'User removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({})
            .populate('citizen', 'name email phone city gender createdAt')
            .populate({
                path: 'assignedOfficer',
                select: 'name email phone city gender createdAt isAvailable department',
                populate: { path: 'department', select: 'name description' }
            })
            .populate('department', 'name description city createdAt')
            .populate('transferredTo', 'name description city')
            .populate('transferredBy', 'name email phone')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all SOS requests
// @route   GET /api/admin/sos
// @access  Private/Admin
const getAllSOS = async (req, res) => {
    try {
        const sosRequests = await SOS.find({})
            .populate('citizen', 'name email phone')
            .populate('assignedRescueTeam', 'name email')
            .sort({ createdAt: -1 });
        res.json(sosRequests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const createDepartment = async (req, res) => {
    try {
        const { name, description, head } = req.body;

        const department = await Department.create({
            name,
            description,
            head
        });

        res.status(201).json(department);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.find({}).populate('head', 'name email');
        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getUsersByRole = async (req, res) => {
    try {
        const { role } = req.params;


        const validRoles = ['Admin', 'Citizen', 'Officer', 'RescueTeam'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: 'Invalid role specified' });
        }

        const users = await User.find({ role })
            .select('-password')
            .populate('department', 'name')
            .sort({ createdAt: -1 });

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        await Department.deleteOne({ _id: req.params.id });
        res.json({ message: 'Department removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const createCategory = async (req, res) => {
    try {
        const { name, description, type, department } = req.body;


        if (!name || !type || !department) {
            return res.status(400).json({
                message: 'Name, type, and department are required fields'
            });
        }


        const validTypes = ['Complaint', 'SOS', 'Both'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                message: `Invalid type. Must be one of: ${validTypes.join(', ')}`
            });
        }


        const categoryExists = await Category.findOne({ name });
        if (categoryExists) {
            return res.status(400).json({
                message: 'Category with this name already exists'
            });
        }

        // Create the category
        const category = await Category.create({
            name: name.trim(),
            description: description?.trim() || '',
            type,
            department
        });

        console.log('Category created successfully:', category);
        res.status(201).json(category);
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({
            message: error.message || 'Failed to create category',
            error: process.env.NODE_ENV === 'development' ? error : undefined
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        const { name, description, type, department, isActive } = req.body;
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        category.name = name || category.name;
        category.description = description || category.description;
        category.type = type || category.type;
        category.department = department || category.department;
        if (isActive !== undefined) category.isActive = isActive;

        const updatedCategory = await category.save();
        res.json(updatedCategory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find({}).populate('department', 'name');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        await Category.deleteOne({ _id: req.params.id });
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getDashboardAnalytics = async (req, res) => {
    try {
        // 1. Overview Counts
        const totalUsers = await User.countDocuments({ role: 'Citizen' });
        const totalOfficers = await User.countDocuments({ role: 'Officer' });
        const totalComplaints = await Complaint.countDocuments();
        const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
        const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
        const activeSOS = await SOS.countDocuments({ status: { $ne: 'Resolved' } });
        const totalSOS = await SOS.countDocuments();

        // 2. Category-wise distribution
        const complaintsByCategory = await Complaint.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 3. Status-wise distribution
        const complaintsByStatus = await Complaint.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // 4. Department-wise distribution
        const complaintsByDepartment = await Complaint.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } },
            {
                $lookup: {
                    from: 'departments',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'department'
                }
            },
            {
                $project: {
                    name: { $arrayElemAt: ['$department.name', 0] },
                    count: 1
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 5. Area-wise distribution (Top 8 locations)
        const complaintsByArea = await Complaint.aggregate([
            { $group: { _id: '$location.address', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 8 }
        ]);

        // 6. Monthly Trend (Last 12 months) — for Line Chart
        const now = new Date();
        const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
        const monthlyTrendRaw = await Complaint.aggregate([
            { $match: { createdAt: { $gte: twelveMonthsAgo } } },
            {
                $group: {
                    _id: {
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        // Build a full 12-month array (fill 0s for months with no data)
        const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthlyTrend = [];
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const m = d.getMonth() + 1;
            const y = d.getFullYear();
            const found = monthlyTrendRaw.find(r => r._id.month === m && r._id.year === y);
            monthlyTrend.push({
                label: `${MONTHS[m - 1]} ${y}`,
                month: m,
                year: y,
                count: found ? found.count : 0
            });
        }

        // 7. Officer Performance (Top 5 by resolved cases)
        const officerPerformance = await Complaint.aggregate([
            { $match: { status: 'Resolved', assignedOfficer: { $exists: true } } },
            {
                $group: {
                    _id: '$assignedOfficer',
                    resolvedCount: { $sum: 1 },
                    avgRating: { $avg: '$citizenFeedback.rating' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'officer'
                }
            },
            {
                $project: {
                    name: { $arrayElemAt: ['$officer.name', 0] },
                    resolvedCount: 1,
                    avgRating: { $ifNull: [{ $round: ['$avgRating', 1] }, 0] }
                }
            },
            { $sort: { resolvedCount: -1, avgRating: -1 } },
            { $limit: 5 }
        ]);

        // 8. SOS Stats (By Emergency Type) — for Radar & Polar
        const sosByType = await SOS.aggregate([
            { $group: { _id: '$emergencyType', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 9. Women Safety Radar Data — 5 axes
        const womenSafetyTypes = ['Women Safety', 'Harassment', 'Domestic Violence'];
        const womenSOS = await SOS.find({ emergencyType: { $in: womenSafetyTypes } });
        const womenRadar = {
            total: womenSOS.length,
            active: womenSOS.filter(s => s.status === 'Active').length,
            resolved: womenSOS.filter(s => s.status === 'Resolved').length,
            critical: womenSOS.filter(s => s.priority === 'Critical' || s.priority === 'High').length,
            responseTime: womenSOS.filter(s => s.responseTime && s.responseTime < 30).length,
        };

        // 10. SOS Scatter Data — hour-of-day vs priority-weight (for scatter chart)
        const allSOS = await SOS.find({}).select('createdAt priority emergencyType location');
        const priorityWeight = { Low: 1, Medium: 2, High: 3, Critical: 4 };
        const sosScatter = allSOS.map(s => ({
            x: new Date(s.createdAt).getHours(),
            y: priorityWeight[s.priority] || 2,
            type: s.emergencyType,
            label: `${s.emergencyType} at ${new Date(s.createdAt).getHours()}:00`
        }));

        // 11. SOS by Location (Top 8) — for Polar Area Chart
        const sosByLocation = await SOS.aggregate([
            { $group: { _id: '$location.address', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 8 }
        ]);

        // 12. Critical Complaints (Recent 5)
        const criticalComplaints = await Complaint.find({ priority: 'Critical' })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('department', 'name')
            .select('title priority status createdAt location department');


        res.json({
            overview: {
                totalUsers,
                totalOfficers,
                totalComplaints,
                pendingComplaints,
                resolvedComplaints,
                activeSOS,
                totalSOS
            },
            byCategory: complaintsByCategory,
            byStatus: complaintsByStatus,
            byDepartment: complaintsByDepartment,
            byArea: complaintsByArea,
            monthlyTrend,
            officerPerformance,
            sosStats: {
                total: totalSOS,
                byType: sosByType
            },
            womenRadar,
            sosScatter,
            sosByLocation,
            criticalComplaints
        });
    } catch (error) {
        console.error('Error in getDashboardAnalytics:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    getAllComplaints,
    getAllSOS,
    createDepartment,
    getAllDepartments,
    deleteDepartment,
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory,
    getUsersByRole,
    getDashboardAnalytics
};

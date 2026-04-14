const express = require('express');
const router = express.Router();
const {
    getMonthlyComplaints,
    getDepartmentCategoryComplaints,
    getLocationComplaints,
    getWomenSOSData,
    getSOSDistribution
} = require('../controllers/chartController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Get monthly complaint statistics (Line Chart)
router.get('/complaints-monthly', protect, restrictTo('Admin'), getMonthlyComplaints);

// Get department-wise and category-wise complaints (Mixed Chart)
router.get('/complaints-department-category', protect, restrictTo('Admin'), getDepartmentCategoryComplaints);

// Get location-wise complaints (Polar Area Chart)
router.get('/complaints-location', protect, restrictTo('Admin'), getLocationComplaints);

// Get women safety SOS data (Radar Chart)
router.get('/women-sos', protect, restrictTo('Admin'), getWomenSOSData);

// Get SOS distribution data (Scatter Chart)
router.get('/sos-distribution', protect, restrictTo('Admin'), getSOSDistribution);

module.exports = router;

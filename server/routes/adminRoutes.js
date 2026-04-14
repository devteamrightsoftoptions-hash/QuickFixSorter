const express = require('express');
const router = express.Router();
router.use((req, res, next) => {
    console.log('Admin Route accessed:', req.method, req.url);
    next();
});
const {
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
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');


router.get('/users', protect, restrictTo('Admin'), getAllUsers);
router.get('/users/role/:role', protect, restrictTo('Admin'), getUsersByRole);
router.post('/users', protect, restrictTo('Admin'), createUser);
router.put('/users/:id', protect, restrictTo('Admin'), updateUser);
router.delete('/users/:id', protect, restrictTo('Admin'), deleteUser);

router.get('/complaints', protect, restrictTo('Admin'), getAllComplaints);


router.get('/sos', protect, restrictTo('Admin'), getAllSOS);
router.post('/departments', protect, restrictTo('Admin'), createDepartment);
router.get('/departments', protect, restrictTo('Admin', 'Officer'), getAllDepartments);
router.delete('/departments/:id', protect, restrictTo('Admin'), deleteDepartment);
router.post('/categories', protect, restrictTo('Admin'), createCategory);
router.get('/categories', protect, restrictTo('Admin'), getAllCategories);
router.put('/categories/:id', protect, restrictTo('Admin'), updateCategory);
router.delete('/categories/:id', protect, restrictTo('Admin'), deleteCategory);

router.get('/analytics', protect, restrictTo('Admin'), getDashboardAnalytics);

// ── Comprehensive list of major Indian cities (used as fallback & for dropdowns)
const ALL_INDIA_CITIES = [
    // ── Pan-India ──────────────────────────────────────────────────────────
    'Agra', 'Ahmedabad', 'Ajmer', 'Aligarh', 'Allahabad (Prayagraj)', 'Alwar',
    'Ambala', 'Amravati', 'Amritsar', 'Anand', 'Aurangabad', 'Bareilly',
    'Bengaluru', 'Bhavnagar', 'Bhilai', 'Bhilwara', 'Bhopal', 'Bhubaneswar',
    'Bikaner', 'Chandigarh', 'Chennai', 'Coimbatore', 'Cuttack', 'Davanagere',
    'Dehradun', 'Delhi', 'Dhanbad', 'Durgapur', 'Erode', 'Faridabad',
    'Firozabad', 'Ghaziabad', 'Gorakhpur', 'Gulbarga', 'Guntur', 'Gurgaon',
    'Guwahati', 'Gwalior', 'Hubli-Dharwad', 'Hyderabad', 'Indore', 'Jabalpur',
    'Jaipur', 'Jalandhar', 'Jammu', 'Jamnagar', 'Jamshedpur', 'Jodhpur',
    'Kalyan-Dombivli', 'Kanpur', 'Kolhapur', 'Kolkata', 'Kota',
    'Ludhiana', 'Madurai', 'Mangaluru', 'Meerut', 'Moradabad',
    'Mumbai', 'Mysuru', 'Nagpur', 'Nashik', 'Navi Mumbai', 'Nellore',
    'Noida', 'Patna', 'Puducherry', 'Pune', 'Raipur', 'Rajkot',
    'Ranchi', 'Salem', 'Sangli', 'Siliguri', 'Solapur', 'Srinagar',
    'Surat', 'Thane', 'Tiruchirappalli', 'Tirunelveli', 'Tiruppur', 'Tirupati',
    'Udaipur', 'Ujjain', 'Vadodara', 'Varanasi', 'Vijayawada', 'Visakhapatnam',
    'Warangal',
    // ── Kerala ─────────────────────────────────────────────────────────────
    'Thiruvananthapuram', 'Kollam', 'Alappuzha', 'Kottayam', 'Pathanamthitta',
    'Idukki', 'Ernakulam', 'Kochi', 'Thrissur', 'Palakkad',
    'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod',
    'Thalassery', 'Tirur', 'Manjeri', 'Ponnani', 'Perinthalmanna',
    'Kayamkulam', 'Changanacherry', 'Thodupuzha', 'Chalakudy', 'Irinjalakuda',
    'Muvattupuzha', 'Attingal', 'Vatakara', 'Kanhangad', 'Punalur',
    'Munnar', 'Guruvayur', 'Payyanur', 'Nedumangad', 'Neyyattinkara',
    'Ettumanoor', 'Piravom', 'Perumbavoor', 'Angamaly', 'Aluva',
    'Thrippunithura', 'Maradu', 'Kalamassery', 'Kakkanad', 'Kothamangalam',
    'Kalpetta', 'Mananthavady', 'Sulthan Bathery'
].sort();

// @desc    Get ALL Indian cities (for complaint registration & fallback dropdowns)
// @route   GET /api/admin/cities
// @access  Private (any authenticated user)
router.get('/cities', protect, (req, res) => {
    res.json(ALL_INDIA_CITIES);
});

// @desc    Get ALL Indian cities (for admin dropdowns — officer creation, etc.)
// @route   GET /api/admin/all-cities
// @access  Private (Admin only)
router.get('/all-cities', protect, restrictTo('Admin'), (req, res) => {
    res.json(ALL_INDIA_CITIES);
});

// @desc    Check officer availability for a specific city
// @route   GET /api/admin/city-officer-status/:city
// @access  Private (any authenticated user — needed for complaint form warning)
router.get('/city-officer-status/:city', protect, async (req, res) => {
    try {
        const User = require('../models/User');
        const city = req.params.city;

        // Count ALL officers in this city
        const totalCount = await User.countDocuments({
            role: 'Officer',
            city: { $regex: new RegExp(`^${city}$`, 'i') }
        });

        // Count AVAILABLE officers in this city
        const availableCount = await User.countDocuments({
            role: 'Officer',
            city: { $regex: new RegExp(`^${city}$`, 'i') },
            isAvailable: true
        });

        res.json({
            city,
            hasOfficers: totalCount > 0,
            availableCount,
            totalCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

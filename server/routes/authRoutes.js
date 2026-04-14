const express = require('express');
const router = express.Router();
const { setupAdmin, adminLogin, registerUser, loginUser, getMe, createInternalUser } = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.post('/create/admin', setupAdmin);
router.post('/admin-login', adminLogin);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.post('/create-user', protect, restrictTo('Admin'), createInternalUser);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { updateUserLocation, getCurrentLocation, getNearbyTeams } = require('../controllers/locationController');

// Update user location
router.put('/update', protect, updateUserLocation);

// Get current user location
router.get('/current', protect, getCurrentLocation);

// Get nearby rescue teams
router.get('/nearby-teams', protect, getNearbyTeams);

module.exports = router;

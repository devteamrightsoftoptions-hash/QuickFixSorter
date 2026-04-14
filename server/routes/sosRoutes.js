const express = require('express');
const router = express.Router();
const {
    createSOS,
    getActiveSOS,
    getAssignedSOS,
    acceptSOS,
    rejectSOS,
    resolveSOS,
    updateRescueStatus,
    getNearbyRescueTeams,
    getSOSById,
    updateSOSStatus,
    getMySOSHistory,
    getSOSStats,
    getAllSOS,
    getRescueAllSOS,
    updateSOSLocation
} = require('../controllers/sosController');
const { protect, restrictTo, optionalProtect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Create SOS (Public/Citizen)
router.post('/', optionalProtect, upload.array('images', 5), createSOS);

// Update Location (Public/Citizen)
router.put('/:id/location', optionalProtect, updateSOSLocation);

// Get all SOS requests (Admin)
router.get('/', protect, restrictTo('Admin'), getAllSOS);

// Get SOS History (Citizen) - MUST be before /:id route
router.get('/history', protect, restrictTo('Citizen'), getMySOSHistory);

// Get SOS statistics (Officer/RescueTeam)
router.get('/stats', protect, restrictTo('Officer', 'RescueTeam'), getSOSStats);

// Get active SOS requests (Officer)
router.get('/active', protect, restrictTo('Officer', 'RescueTeam'), getActiveSOS);

// Get assigned SOS requests (RescueTeam)
router.get('/assigned', protect, restrictTo('RescueTeam'), getAssignedSOS);

// Accept SOS request (RescueTeam)
router.put('/:id/accept', protect, restrictTo('RescueTeam'), acceptSOS);

// Reject SOS request (RescueTeam)
router.put('/:id/reject', protect, restrictTo('RescueTeam'), rejectSOS);

// Update SOS status (Officer/RescueTeam)
router.put('/:id/status', protect, restrictTo('Officer', 'RescueTeam'), updateSOSStatus);

// Resolve SOS request (RescueTeam)
router.put('/:id/resolve', protect, restrictTo('RescueTeam'), resolveSOS);

// Update rescue team status and location (RescueTeam)
router.put('/rescue/update-status', protect, restrictTo('RescueTeam'), updateRescueStatus);

// Get ALL SOS requests including resolved (RescueTeam full history)
router.get('/all', protect, restrictTo('RescueTeam'), getRescueAllSOS);

// Get single SOS request (Citizen/RescueTeam)
router.get('/:id', protect, getSOSById);

// Get nearby rescue teams (Admin)
router.get('/rescue/nearby', protect, restrictTo('Admin'), getNearbyRescueTeams);

module.exports = router;

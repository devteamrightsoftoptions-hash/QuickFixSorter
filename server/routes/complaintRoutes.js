const express = require('express');
const router = express.Router();
const {
    submitComplaint,
    getMyComplaints,
    getAllComplaints,
    getAssignedComplaints,
    updateComplaintStatus,
    assignComplaint,
    getComplaintById,
    submitFeedback,
    getCategoriesForComplaint,
    getOfficerStats,
    transferComplaint,
    getDepartmentsForOfficer,
    getComplaintMessages,
    sendComplaintMessage,
    markMessagesRead
} = require('../controllers/complaintController');
const { protect, restrictTo, optionalProtect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get categories (Citizen/Public)
router.get('/categories', optionalProtect, getCategoriesForComplaint);

// Get officer stats
router.get('/stats', protect, restrictTo('Officer'), getOfficerStats);

// Get departments (Officer/Admin)
router.get('/departments', protect, restrictTo('Officer', 'Admin'), getDepartmentsForOfficer);

// Submit complaint (Citizen)
router.post('/', protect, restrictTo('Citizen'), upload.array('images', 5), submitComplaint);

// Get my complaints (Citizen)
router.get('/my', protect, restrictTo('Citizen'), getMyComplaints);

// Get all complaints (Officer/Admin)
router.get('/', protect, restrictTo('Officer', 'Admin'), getAllComplaints);

// Get assigned complaints (Officer)
router.get('/assigned', protect, restrictTo('Officer'), getAssignedComplaints);

// Update complaint status (Officer)
router.put('/:id/status', protect, restrictTo('Officer'), updateComplaintStatus);

// Transfer complaint (Officer)
router.put('/:id/transfer', protect, restrictTo('Officer'), transferComplaint);

// Assign complaint (Admin)
router.put('/:id/assign', protect, restrictTo('Admin'), assignComplaint);

// ── Complaint Chat Messages ──────────────────────────────────────────────────
// Get all messages for a complaint
router.get('/:id/messages', protect, getComplaintMessages);

// Send a message on a complaint (Officer or Citizen)
router.post('/:id/messages', protect, sendComplaintMessage);

// Mark messages as read
router.put('/:id/messages/read', protect, markMessagesRead);
// ────────────────────────────────────────────────────────────────────────────

// Get single complaint (must be AFTER specific routes to avoid :id catching them)
router.get('/:id', protect, getComplaintById);

// Submit feedback (Citizen)
router.put('/:id/feedback', protect, restrictTo('Citizen'), submitFeedback);

module.exports = router;

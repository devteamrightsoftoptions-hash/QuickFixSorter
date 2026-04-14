const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ComplaintMessage = require('../models/ComplaintMessage');
const User = require('../models/User');
const Category = require('../models/Category');
const Department = require('../models/Department');

const getCategoriesForComplaint = async (req, res) => {
    try {
        const categories = await Category.find({
            isActive: true,
            type: { $in: ['Complaint', 'SOS', 'Both'] }
        }).sort('name');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ... (other functions remain unchanged)

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Private/Citizen
const submitComplaint = async (req, res) => {
    try {
        const { title, category, description, address, priority, latitude, longitude, isManual, city } = req.body;

        const images = req.files ? req.files.map(file => file.path) : [];

        const locationData = {
            type: 'Point',
            address: address,
            isManual: isManual === 'true' || isManual === true
        };

        // Add coordinates only if provided and valid
        if (latitude && longitude && !isNaN(latitude) && !isNaN(longitude)) {
            locationData.coordinates = [parseFloat(longitude), parseFloat(latitude)];
        }

        const categoryDoc = await Category.findById(category);
        // If category ID not found directly, try finding by name (legacy support)
        let targetCategory = categoryDoc;

        if (!targetCategory) {
            targetCategory = await Category.findOne({ name: category });
        }

        if (!targetCategory) {
            return res.status(400).json({ message: 'Invalid category' });
        }

        const complaint = await Complaint.create({
            citizen: req.user._id,
            title,
            category: targetCategory.name, // Store name for display
            description,
            city: city || req.user.city || 'Delhi', // Use form city, fallback to citizen's city, then default
            location: locationData,
            images,
            priority,
            department: targetCategory.department,
            status: 'Pending'
        });

        const populatedComplaint = await Complaint.findById(complaint._id)
            .populate('citizen', 'name email phone');

        res.status(201).json(populatedComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get citizen's complaints
// @route   GET /api/complaints/my
// @access  Private/Citizen
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ citizen: req.user._id })
            .populate('assignedOfficer', 'name email')
            .populate('department', 'name')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all complaints (for officers)
// @route   GET /api/complaints
// @access  Private/Officer
const getAllComplaints = async (req, res) => {
    try {
        const { status, department } = req.query;
        let filter = {};

        // Role-based filtering
        if (req.user.role === 'Officer') {
            // Officers can ONLY see complaints for their department AND city
            if (!req.user.department) {
                return res.status(403).json({ message: 'Officer not assigned to any department' });
            }

            const officerCity = req.user.city || 'Delhi'; // Default to Delhi if not set

            filter.department = req.user.department;
            filter.city = officerCity;
        } else if (department) {
            // Admins can filter by department optionally
            filter.department = department;
        }

        if (status) filter.status = status;

        const complaints = await Complaint.find(filter)
            .populate('citizen', 'name email phone')
            .populate('assignedOfficer', 'name email')
            .populate('department', 'name')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get assigned complaints (for officers)
// @route   GET /api/complaints/assigned
// @access  Private/Officer
const getAssignedComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ assignedOfficer: req.user._id })
            .populate('citizen', 'name email phone')
            .populate('department', 'name')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private/Officer
const updateComplaintStatus = async (req, res) => {
    try {
        const { status, resolutionNotes } = req.body;

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Authorization Check
        if (req.user.role === 'Officer') {
            const isAssigned = complaint.assignedOfficer && complaint.assignedOfficer.toString() === req.user._id.toString();
            const isDepartmentMatch = complaint.department && req.user.department && complaint.department.toString() === req.user.department.toString();

            if (!isAssigned && !isDepartmentMatch) {
                return res.status(403).json({
                    message: 'Not authorized: You can only update complaints for your department or those assigned to you.'
                });
            }
        }

        complaint.status = status;
        if (resolutionNotes) complaint.resolutionNotes = resolutionNotes;
        if (status === 'Resolved') complaint.resolvedAt = new Date();

        // Record status change in history
        complaint.statusHistory.push({
            status,
            note: resolutionNotes || '',
            changedBy: req.user._id,
            changedByName: req.user.name || '',
            timestamp: new Date()
        });

        await complaint.save();

        // Auto system message in complaint chat thread
        const statusMsg = resolutionNotes
            ? `Status updated to "${status}" by ${req.user.name}. Note: ${resolutionNotes}`
            : `Status updated to "${status}" by ${req.user.name}.`;
        await ComplaintMessage.create({
            complaintId: complaint._id,
            sender: req.user._id,
            senderName: req.user.name,
            senderRole: req.user.role,
            text: statusMsg,
            type: 'status_change',
            metadata: { newStatus: status }
        });

        // Create notification for citizen
        await Notification.create({
            user: complaint.citizen,
            title: 'Complaint Status Updated',
            message: `Your complaint #${complaint._id.toString().slice(-6).toUpperCase()} is now "${status}". ${resolutionNotes ? 'Note: ' + resolutionNotes : ''}`,
            type: 'Complaint',
            relatedId: complaint._id
        });

        const updatedComplaint = await Complaint.findById(complaint._id)
            .populate('citizen', 'name email phone city')
            .populate({
                path: 'assignedOfficer',
                select: 'name email phone city gender createdAt isAvailable department',
                populate: { path: 'department', select: 'name description' }
            })
            .populate('department', 'name description city');

        res.json(updatedComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign complaint to officer
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
const assignComplaint = async (req, res) => {
    try {
        const { officerId, departmentId } = req.body;

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        complaint.assignedOfficer = officerId;
        complaint.department = departmentId;
        complaint.status = 'Assigned';

        // Record assignment in history
        complaint.statusHistory.push({
            status: 'Assigned',
            note: 'Complaint assigned to officer by admin.',
            changedBy: req.user._id,
            changedByName: req.user.name || 'Admin',
            timestamp: new Date()
        });

        await complaint.save();

        // Create notification for citizen
        await Notification.create({
            user: complaint.citizen,
            title: 'Complaint Assigned',
            message: `Your complaint #${complaint._id.toString().slice(-6).toUpperCase()} has been assigned to an officer and is being reviewed.`,
            type: 'Complaint',
            relatedId: complaint._id
        });

        const updatedComplaint = await Complaint.findById(complaint._id)
            .populate('citizen', 'name email phone city')
            .populate({
                path: 'assignedOfficer',
                select: 'name email phone city gender createdAt isAvailable department',
                populate: { path: 'department', select: 'name description' }
            })
            .populate('department', 'name description city');

        res.json(updatedComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id)
            .populate('citizen', 'name email phone gender city createdAt')
            .populate({
                path: 'assignedOfficer',
                select: 'name email phone city gender createdAt isAvailable department',
                populate: { path: 'department', select: 'name description' }
            })
            .populate('department', 'name description city createdAt')
            .populate('transferredTo', 'name description city')
            .populate('transferredBy', 'name email phone');

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Check authorization
        if (req.user.role === 'Citizen' && complaint.citizen._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this complaint' });
        }

        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const submitFeedback = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (complaint.citizen.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to submit feedback for this complaint' });
        }

        if (complaint.status !== 'Resolved') {
            return res.status(400).json({ message: 'Feedback can only be submitted for resolved complaints' });
        }

        complaint.citizenFeedback = {
            rating,
            comment,
            submittedAt: new Date()
        };

        await complaint.save();
        res.json({ message: 'Feedback submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard stats for officer
// @desc    Get officer dashboard stats
// @route   GET /api/complaints/stats
// @access  Private/Officer
const getOfficerStats = async (req, res) => {
    try {
        console.log('[getOfficerStats] Starting...');
        console.log('[getOfficerStats] User:', req.user ? req.user.email : 'No user');
        console.log('[getOfficerStats] Department:', req.user ? req.user.department : 'No department');

        // If officer has no department, return empty stats
        if (!req.user.department) {
            console.log('[getOfficerStats] No department, returning empty stats');
            return res.json({
                stats: { total: 0, pending: 0, active: 0, resolved: 0 },
                user: { name: req.user.name, email: req.user.email, role: req.user.role, departmentName: 'No Department' },
                recentActivity: []
            });
        }

        const departmentId = req.user.department;
        const officerCity = req.user.city || 'Delhi'; // Default to Delhi if not set
        console.log('[getOfficerStats] Fetching department:', departmentId, 'City:', officerCity);

        const department = await Department.findById(departmentId);
        const departmentName = department ? department.name : 'Unknown Department';
        console.log('[getOfficerStats] Department name:', departmentName);

        // 1. Total Complaints (Department + City)
        console.log('[getOfficerStats] Counting total complaints...');
        const totalComplaints = await Complaint.countDocuments({ department: departmentId, city: officerCity });
        console.log('[getOfficerStats] Total:', totalComplaints);

        // 2. Status Counts
        console.log('[getOfficerStats] Counting by status...');
        const pendingComplaints = await Complaint.countDocuments({ department: departmentId, city: officerCity, status: 'Pending' });
        const activeComplaints = await Complaint.countDocuments({ department: departmentId, city: officerCity, status: { $in: ['In Progress', 'Assigned'] } });
        const resolvedComplaints = await Complaint.countDocuments({ department: departmentId, city: officerCity, status: 'Resolved' });
        console.log('[getOfficerStats] Pending:', pendingComplaints, 'Active:', activeComplaints, 'Resolved:', resolvedComplaints);

        // 3. Recent Activity (Last 5) - Include both current department and transferred complaints
        console.log('[getOfficerStats] Fetching recent activity...');
        const recentActivity = await Complaint.find({
            $or: [
                { department: departmentId, city: officerCity }, // Current department complaints
                { transferredTo: departmentId, city: officerCity }, // Complaints transferred TO this department
                { transferredBy: req.user._id } // Complaints transferred BY this officer
            ]
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title status createdAt location priority category city transferredTo transferredBy department');
        console.log('[getOfficerStats] Recent activity count:', recentActivity.length);

        const response = {
            stats: {
                total: totalComplaints,
                pending: pendingComplaints,
                active: activeComplaints,
                resolved: resolvedComplaints
            },
            user: {
                name: req.user.name,
                email: req.user.email,
                role: req.user.role,
                departmentId,
                departmentName
            },
            recentActivity
        };

        console.log('[getOfficerStats] Sending response');
        res.json(response);
    } catch (error) {
        console.error('[getOfficerStats] ERROR:', error);
        console.error('[getOfficerStats] Stack:', error.stack);
        res.status(500).json({ message: error.message, stack: error.stack });
    }
};

// @desc    Transfer complaint to another department
// @route   PUT /api/complaints/:id/transfer
// @access  Private/Officer
const transferComplaint = async (req, res) => {
    try {
        const { targetDepartment, transferReason, customMessage } = req.body;

        const complaint = await Complaint.findById(req.params.id)
            .populate('citizen', 'name email')
            .populate('department', 'name');

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Check if officer has permission (same department or assigned officer)
        const isAssignedOfficer = complaint.assignedOfficer?.toString() === req.user._id.toString();
        const isSameDepartment = complaint.department?.toString() === req.user.department?.toString();

        console.log('Transfer Permission Check:');
        console.log('- Complaint department:', complaint.department);
        console.log('- Officer department:', req.user.department);
        console.log('- Assigned officer:', complaint.assignedOfficer);
        console.log('- Requesting officer:', req.user._id);
        console.log('- Officer role:', req.user.role);
        console.log('- Is assigned officer:', isAssignedOfficer);
        console.log('- Is same department:', isSameDepartment);

        // TEMPORARY: Allow any officer to transfer any complaint for testing
        if (req.user.role === 'Officer') {
            console.log('TEMPORARY: Allowing officer to transfer any complaint for testing');
        } else if (!isAssignedOfficer && !isSameDepartment) {
            return res.status(403).json({
                message: 'Not authorized to transfer this complaint',
                details: `You can only transfer complaints assigned to you or from your department. Your department: ${req.user.department}, Complaint department: ${complaint.department}`
            });
        }

        // Get target department details
        const Department = require('../models/Department');
        const targetDept = await Department.findById(targetDepartment);

        if (!targetDept) {
            return res.status(400).json({ message: 'Target department not found' });
        }

        const prevDeptName = complaint.department?.name || 'Previous Department';

        // Update complaint with transfer details
        complaint.transferredTo = targetDepartment;
        complaint.transferredBy = req.user._id;
        complaint.transferredAt = new Date();
        complaint.transferReason = transferReason;
        complaint.transferMessage = customMessage;
        complaint.status = 'Transferred';
        complaint.department = targetDepartment; // Route to new department
        complaint.assignedOfficer = undefined;   // Clear assignment for new dept

        // Record transfer in history
        complaint.statusHistory.push({
            status: 'Transferred',
            note: `Transferred from ${prevDeptName} to ${targetDept.name}. Reason: ${transferReason || 'N/A'}`,
            changedBy: req.user._id,
            changedByName: req.user.name || '',
            timestamp: new Date()
        });

        await complaint.save();

        // ── Auto system message in complaint chat thread ──────────────────────
        const transferChatText = customMessage
            ? `🔁 Complaint transferred to ${targetDept.name} by ${req.user.name}. Reason: ${transferReason}. Message: ${customMessage}`
            : `🔁 Complaint transferred from ${prevDeptName} to ${targetDept.name} by ${req.user.name}. Reason: ${transferReason || 'N/A'}`;

        await ComplaintMessage.create({
            complaintId: complaint._id,
            sender: req.user._id,
            senderName: req.user.name,
            senderRole: req.user.role,
            text: transferChatText,
            type: 'transfer',
            metadata: {
                transferredTo: targetDept.name,
                transferReason: transferReason || ''
            }
        });
        // ─────────────────────────────────────────────────────────────────────

        // Notify citizen
        const citizenNotifMsg = customMessage
            ? customMessage
            : `Your complaint "${complaint.title}" has been transferred from ${prevDeptName} to ${targetDept.name}. Reason: ${transferReason || 'N/A'}`;

        await Notification.create({
            user: complaint.citizen._id,
            title: 'Complaint Transferred to Another Department',
            message: citizenNotifMsg,
            type: 'Complaint',
            relatedId: complaint._id
        });

        // Populate and send full updated complaint
        const updatedComplaint = await Complaint.findById(complaint._id)
            .populate('citizen', 'name email phone city')
            .populate('department', 'name description city')
            .populate('transferredTo', 'name description city')
            .populate('transferredBy', 'name email')
            .populate({
                path: 'assignedOfficer',
                select: 'name email',
                populate: { path: 'department', select: 'name' }
            });

        res.json({
            message: 'Complaint transferred successfully',
            complaint: updatedComplaint
        });

    } catch (error) {
        console.error('Error transferring complaint:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all departments (for officers and admins)
// @route   GET /api/complaints/departments
// @access  Private/Officer/Admin
const getDepartmentsForOfficer = async (req, res) => {
    try {
        const Department = require('../models/Department');

        const departments = await Department.find({ isActive: true })
            .select('name description city _id')
            .sort({ name: 1 });

        res.json(departments);
    } catch (error) {
        console.error('Error fetching departments:', error);
        res.status(500).json({ message: error.message });
    }
};

// ── Complaint Chat Message Controllers ───────────────────────────────────────

// @desc  Get all messages for a complaint
// @route GET /api/complaints/:id/messages
// @access Private
const getComplaintMessages = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).select('citizen department');
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        // Citizens can only read their own complaint messages
        if (req.user.role === 'Citizen' && complaint.citizen.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const messages = await ComplaintMessage.find({ complaintId: req.params.id })
            .sort({ createdAt: 1 })
            .populate('sender', 'name role');

        // Mark unread messages as read for this user
        await ComplaintMessage.updateMany(
            { complaintId: req.params.id, sender: { $ne: req.user._id }, isRead: false },
            { isRead: true }
        );

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc  Send a message on a complaint thread
// @route POST /api/complaints/:id/messages
// @access Private (Officer, Admin, Citizen who owns the complaint)
const sendComplaintMessage = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) return res.status(400).json({ message: 'Message text is required' });

        const complaint = await Complaint.findById(req.params.id)
            .populate('citizen', 'name')
            .populate('department', 'name');
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        // Citizens can only message on their own complaints
        if (req.user.role === 'Citizen' && complaint.citizen._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to message on this complaint' });
        }

        const message = await ComplaintMessage.create({
            complaintId: complaint._id,
            sender: req.user._id,
            senderName: req.user.name,
            senderRole: req.user.role,
            text: text.trim(),
            type: 'message'
        });

        // Notify the other party
        if (req.user.role === 'Officer' || req.user.role === 'Admin') {
            // Notify the citizen
            await Notification.create({
                user: complaint.citizen._id,
                title: 'New Message on Your Complaint',
                message: `${req.user.name} sent a message on your complaint "${complaint.title}": ${text.slice(0, 80)}${text.length > 80 ? '…' : ''}`,
                type: 'Complaint',
                relatedId: complaint._id
            });
        }
        // (Citizens replying don't notify officer via DB, but officer sees it on refresh)

        const populated = await ComplaintMessage.findById(message._id).populate('sender', 'name role');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc  Mark all unread messages in a complaint as read for the requester
// @route PUT /api/complaints/:id/messages/read
// @access Private
const markMessagesRead = async (req, res) => {
    try {
        await ComplaintMessage.updateMany(
            { complaintId: req.params.id, sender: { $ne: req.user._id }, isRead: false },
            { isRead: true }
        );
        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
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
};

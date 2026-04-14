const SOS = require('../models/SOS');
const User = require('../models/User');
const Notification = require('../models/Notification');
const axios = require('axios');

// @desc    Create SOS emergency request
// @route   POST /api/sos
// @access  Private/Citizen
const createSOS = async (req, res) => {
    try {
        console.log('--- createSOS Entry ---');
        console.log('Headers:', req.headers['content-type']);
        console.log('Body keys:', Object.keys(req.body));

        const { emergencyType, description, latitude, longitude, address, phoneNumber, callerName } = req.body;
        let bodyLocation = req.body.location;

        console.log('Step 1: extracted body');

        let finalCoordinates = [0, 0];
        let finalAddress = address || "Address not provided";

        // 1. Try to parse coordinates from flat fields (priority for FormData)
        if (latitude !== undefined && longitude !== undefined) {
            console.log('Step 2a: Parsing lat/lng');
            const lat = parseFloat(latitude);
            const lng = parseFloat(longitude);
            if (!isNaN(lat) && !isNaN(lng)) {
                finalCoordinates = [lng, lat];
            }
        }
        // 2. Try to parse from location object
        else if (bodyLocation) {
            console.log('Step 2b: Parsing location object');
            if (typeof bodyLocation === 'string') {
                try {
                    bodyLocation = JSON.parse(bodyLocation);
                } catch (e) { console.log('JSON parse error', e); }
            }

            if (bodyLocation && Array.isArray(bodyLocation.coordinates)) {
                finalCoordinates = bodyLocation.coordinates;
            }

            if (bodyLocation && bodyLocation.address && !address) {
                finalAddress = bodyLocation.address;
            }
        }

        console.log('Step 3: Coordinates determined:', finalCoordinates);
        console.log('Step 3: Address determined:', finalAddress);

        // Reverse Geocode to get City
        let detectedCity = "Unknown";
        let cityOptions = [];

        if (finalCoordinates[0] !== 0 || finalCoordinates[1] !== 0) {
            try {
                // finalCoordinates is [lng, lat]
                const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${finalCoordinates[1]}&lon=${finalCoordinates[0]}`, {
                    headers: { 'User-Agent': 'ServiceHub Emergency App/1.0' }
                });

                if (response.data && response.data.address) {
                    const addr = response.data.address;
                    console.log('Step 3.5: Geocoding address components:', JSON.stringify(addr));

                    // Collect all potential city-level names
                    const potentialCities = [
                        addr.city,
                        addr.town,
                        addr.village,
                        addr.suburb,
                        addr.neighbourhood,
                        addr.county,
                        addr.state_district
                    ].filter(Boolean);

                    if (potentialCities.length > 0) {
                        detectedCity = potentialCities[0]; // Primary city for storage
                        cityOptions = potentialCities; // All options for matching
                    }
                    console.log(`Step 3.5: Geocoded city options: ${cityOptions.join(', ')}`);
                }
            } catch (geoErr) {
                console.error('Step 3.5: Geocoding error:', geoErr.message);
            }
        }

        const images = req.files ? req.files.map(file => file.path) : [];
        console.log('Step 4: Images processed');

        const sosData = {
            citizen: req.user ? req.user._id : undefined,
            phoneNumber: phoneNumber || (req.user ? req.user.phone : undefined),
            callerName: callerName || (req.user ? req.user.name : undefined),
            emergencyType,
            description,
            location: {
                type: 'Point',
                coordinates: finalCoordinates,
                address: finalAddress
            },
            city: detectedCity,
            images,
            priority: 'High'
        };
        console.log('Step 5: SOS Data prepared', JSON.stringify(sosData));

        const sos = await SOS.create(sosData);

        console.log('Step 6: SOS Created:', sos._id);

        let fallbackMessage = null;

        // Check for available rescue teams & officers nearby
        console.log(`Step 6.1: Searching for nearest available rescue teams near [${finalCoordinates.join(', ')}]`);

        let assignedTeam = null;
        let availableTeams = [];

        if (finalCoordinates[0] !== 0 || finalCoordinates[1] !== 0) {
            // Find 5 nearest available rescue teams/officers within 15km
            availableTeams = await User.find({
                role: { $in: ['RescueTeam', 'Officer'] },
                isAvailable: true,
                location: {
                    $near: {
                        $geometry: {
                            type: 'Point',
                            coordinates: finalCoordinates // [lng, lat]
                        },
                        $maxDistance: 15000 // 15km limit for precise matching
                    }
                }
            }).limit(5);

            if (availableTeams.length > 0) {
                assignedTeam = availableTeams[0];
                console.log(`Step 6.2: Found ${availableTeams.length} nearby teams within 15km. Assigning closest: ${assignedTeam.name}`);
            } else {
                // Fallback: expand search to 50km if no teams found within 15km
                availableTeams = await User.find({
                    role: { $in: ['RescueTeam', 'Officer'] },
                    isAvailable: true,
                    location: {
                        $near: {
                            $geometry: {
                                type: 'Point',
                                coordinates: finalCoordinates // [lng, lat]
                            },
                            $maxDistance: 50000 // 50km fallback limit
                        }
                    }
                }).limit(5);

                if (availableTeams.length > 0) {
                    assignedTeam = availableTeams[0];
                    console.log(`Step 6.3: Fallback - found ${availableTeams.length} teams within 50km. Assigning closest: ${assignedTeam.name}`);
                }
            }
        }

        if (assignedTeam) {
            sos.assignedRescueTeam = assignedTeam._id;
            sos.status = 'Responding'; // This maps to 'Assigned' in UI typically
            sos.assignedAt = new Date();
            await sos.save();

            assignedTeam.isAvailable = false;
            await assignedTeam.save();
            console.log(`Successfully assigned nearest team: ${assignedTeam.name}`);

            // Create a Notification for the rescue team
            try {
                await Notification.create({
                    user: assignedTeam._id,
                    title: 'New Emergency SOS',
                    message: `An emergency near your location has been assigned to you.`,
                    type: 'SOS',
                    relatedId: sos._id
                });
            } catch (notifyErr) {
                console.error('Error creating notification for rescue team:', notifyErr.message);
            }
        } else {
            console.log(`No active Rescue Team found near coordinates: ${finalCoordinates.join(', ')}.`);
            fallbackMessage = `No nearby rescue team available. Please contact local authorities via 112.`;
        }

        let populatedSOS;
        if (sos.citizen) {
            populatedSOS = await SOS.findById(sos._id)
                .populate('citizen', 'name email phone')
                .populate('assignedRescueTeam', 'name email phone city');
        } else {
            populatedSOS = await SOS.findById(sos._id)
                .populate('assignedRescueTeam', 'name email phone city');
        }

        console.log('Step 7: SOS Populated');

        const responseData = populatedSOS.toJSON();
        if (fallbackMessage) {
            responseData.fallbackMessage = fallbackMessage;
        }

        res.status(201).json(responseData);
    } catch (error) {
        console.error('CRITICAL ERROR in createSOS:', error);
        res.status(500).json({ message: error.message, stack: error.stack, location: 'createSOS' });
    }
};

// @desc    Get all active SOS requests
// @route   GET /api/sos/active
// @access  Private/RescueTeam
const getActiveSOS = async (req, res) => {
    try {
        const query = {
            status: { $in: ['Active', 'Assigned', 'Responding'] },
            isResolved: false
        };

        // Rescue Teams see only 'Active' (unassigned) OR missions assigned specifically to THEM
        if (req.user && req.user.role === 'RescueTeam') {
            query.$or = [
                { status: 'Active' },
                { assignedRescueTeam: req.user._id }
            ];
            // Remove the general status filter from query root if we use $or
            delete query.status;
        } else if (req.user && req.user.role === 'Officer') {
            // Officers see all active/assigned/responding
        }

        const sosRequests = await SOS.find(query)
            .populate('citizen', 'name email phone')
            .sort({ createdAt: -1 });
        res.json(sosRequests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get assigned SOS requests
// @route   GET /api/sos/assigned
// @access  Private/RescueTeam
const getAssignedSOS = async (req, res) => {
    try {
        const sosRequests = await SOS.find({ assignedRescueTeam: req.user._id })
            .populate('citizen', 'name email phone')
            .sort({ createdAt: -1 });
        res.json(sosRequests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Accept SOS request
// @route   PUT /api/sos/:id/accept
// @access  Private/RescueTeam
const acceptSOS = async (req, res) => {
    try {
        const sos = await SOS.findById(req.params.id);

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        if (sos.status !== 'Active') {
            return res.status(400).json({ message: 'SOS request is no longer active' });
        }

        sos.assignedRescueTeam = req.user._id;
        sos.status = 'Responding';

        await sos.save();

        // Create notification for citizen if they exist
        if (sos.citizen) {
            await Notification.create({
                user: sos.citizen,
                title: 'Rescue Team Responding',
                message: `A rescue team is responding to your SOS alert. Please stay calm.`,
                type: 'SOS',
                relatedId: sos._id
            });
        }

        const updatedSOS = await SOS.findById(sos._id)
            .populate('citizen', 'name email phone')
            .populate('assignedRescueTeam', 'name email');

        res.json(updatedSOS);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject SOS request
// @route   PUT /api/sos/:id/reject
// @access  Private/RescueTeam
const rejectSOS = async (req, res) => {
    try {
        const { reason } = req.body;

        const sos = await SOS.findById(req.params.id);

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        sos.status = 'Active';
        sos.assignedRescueTeam = null;

        // Add note about rejection
        sos.notes.push({
            author: req.user._id,
            note: `Rejected: ${reason}`,
            timestamp: new Date()
        });

        await sos.save();

        res.json({ message: 'SOS request rejected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Resolve SOS request
// @route   PUT /api/sos/:id/resolve
// @access  Private/RescueTeam
const resolveSOS = async (req, res) => {
    try {
        const { notes, responseTime } = req.body;

        const sos = await SOS.findById(req.params.id);

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        if (req.user.role === 'RescueTeam') {
            // Allow any rescue team to resolve if they are assisting
            // but we could log who resolved it (notes already does this)
        }

        sos.status = 'Resolved';
        sos.isResolved = true;
        sos.resolvedAt = new Date();
        sos.responseTime = responseTime;

        if (notes) {
            sos.notes.push({
                author: req.user._id,
                note: notes,
                timestamp: new Date()
            });
        }

        await sos.save();

        const updatedSOS = await SOS.findById(sos._id)
            .populate('citizen', 'name email phone')
            .populate('assignedRescueTeam', 'name email');

        res.json(updatedSOS);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update rescue team availability and location
// @route   PUT /api/rescue/update-status
// @access  Private/RescueTeam
const updateRescueStatus = async (req, res) => {
    try {
        const { isAvailable, location } = req.body;
        const update = {};

        if (isAvailable !== undefined) update.isAvailable = isAvailable;
        if (location && location.coordinates) {
            update.location = {
                type: 'Point',
                coordinates: location.coordinates,
                accuracy: location.accuracy || null,
                timestamp: location.timestamp || new Date()
            };
        }

        const rescueTeam = await User.findByIdAndUpdate(
            req.user._id,
            { $set: update },
            { new: true, runValidators: false } // Skip full validation to ensure fast location updates
        ).select('-password');

        if (!rescueTeam) {
            return res.status(404).json({ message: 'Rescue team not found' });
        }

        res.json(rescueTeam);
    } catch (error) {
        console.error('UpdateRescueStatus Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get nearby available rescue teams
// @route   GET /api/rescue/nearby
// @access  Private/Admin
const getNearbyRescueTeams = async (req, res) => {
    try {
        const { longitude, latitude, maxDistance = 10000 } = req.query; // maxDistance in meters

        const rescueTeams = await User.find({
            role: 'RescueTeam',
            isAvailable: true,
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(longitude), parseFloat(latitude)]
                    },
                    $maxDistance: parseInt(maxDistance)
                }
            }
        }).select('name email phone location');

        res.json(rescueTeams);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getSOSById = async (req, res) => {
    try {
        const sos = await SOS.findById(req.params.id)
            .populate('citizen', 'name email phone gender city createdAt')
            .populate('assignedRescueTeam', 'name email phone city role isAvailable');

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        // Check authorization
        if (req.user.role === 'Citizen' && sos.citizen && sos.citizen._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized - This is not your SOS alert' });
        }

        if (req.user.role === 'RescueTeam') {
            // Allow all rescue teams to view any active, assigned, or responding SOS
            // to facilitate coordination across the system.
            const allowedStatuses = ['Active', 'Assigned', 'Responding', 'Arrived', 'Resolved'];
            if (!allowedStatuses.includes(sos.status)) {
                return res.status(403).json({ message: 'Not authorized to view this mission status' });
            }
        }

        res.json(sos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateSOSStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const sos = await SOS.findById(req.params.id);

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        // Officers can update any SOS status
        // Rescue teams can update any SOS to facilitate coordination
        if (req.user.role === 'RescueTeam') {
            // Automatically assign to this rescue team if they are updating it and it's unassigned
            if (!sos.assignedRescueTeam && status === 'Responding') {
                sos.assignedRescueTeam = req.user._id;
                console.log(`SOS ${sos._id} auto-assigned to ${req.user.name} on status update`);
            }
        }

        sos.status = status;

        // If officer is updating and setting to responding, assign to officer
        if (req.user.role === 'Officer' && status === 'Responding' && !sos.assignedRescueTeam) {
            sos.assignedRescueTeam = req.user._id;
        }

        await sos.save();

        // Create notification for citizen if they exist
        if (sos.citizen) {
            await Notification.create({
                user: sos.citizen,
                title: 'SOS Status Updated',
                message: `Your SOS alert #${sos._id.toString().slice(-6).toUpperCase()} is now ${status}.`,
                type: 'SOS',
                relatedId: sos._id
            });
        }

        const updatedSOS = await SOS.findById(sos._id)
            .populate('citizen', 'name email phone')
            .populate('assignedRescueTeam', 'name email');

        res.json(updatedSOS);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMySOSHistory = async (req, res) => {
    try {
        const sosHistory = await SOS.find({ citizen: req.user._id })
            .sort({ createdAt: -1 });
        res.json(sosHistory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get SOS statistics for officer dashboard
// @route   GET /api/sos/stats
// @access  Private/Officer
const getSOSStats = async (req, res) => {
    try {
        console.log('[getSOSStats] Starting...');

        // Total SOS alerts
        const totalSOS = await SOS.countDocuments();

        // Active SOS alerts
        const activeSOS = await SOS.countDocuments({
            status: { $in: ['Active', 'Assigned', 'Responding'] }
        });

        // Resolved SOS alerts
        const resolvedSOS = await SOS.countDocuments({ status: 'Resolved' });

        // False alarms
        const falseAlarms = await SOS.countDocuments({ status: 'False Alarm' });

        // Recent SOS activity (last 5)
        const recentActivity = await SOS.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('citizen', 'name phone')
            .select('emergencyType status createdAt location priority citizen');

        // Calculate average response time for resolved cases
        const avgResponseTime = await SOS.aggregate([
            { $match: { status: 'Resolved', responseTime: { $exists: true, $gt: 0 } } },
            { $group: { _id: null, avgTime: { $avg: '$responseTime' } } }
        ]);

        // Break down by category
        const categoryStats = await SOS.aggregate([
            { $group: { _id: '$emergencyType', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } } } }
        ]);

        const response = {
            stats: {
                total: totalSOS,
                active: activeSOS,
                resolved: resolvedSOS,
                falseAlarms: falseAlarms,
                avgResponseTime: avgResponseTime.length > 0 ? Math.round(avgResponseTime[0].avgTime) : 0
            },
            categoryStats,
            recentActivity
        };

        console.log('[getSOSStats] Response:', response);
        res.json(response);
    } catch (error) {
        console.error('[getSOSStats] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all SOS requests (Admin)
// @route   GET /api/sos
// @access  Private/Admin
const getAllSOS = async (req, res) => {
    try {
        console.log('[getAllSOS] Starting...');

        const sosRequests = await SOS.find()
            .populate('citizen', 'name email phone gender')
            .populate('assignedRescueTeam', 'name email phone city isAvailable')
            .sort({ createdAt: -1 });

        console.log(`[getAllSOS] Found ${sosRequests.length} SOS requests`);
        res.json(sosRequests);
    } catch (error) {
        console.error('[getAllSOS] ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get ALL SOS requests (for Rescue Team full history view)
// @route   GET /api/sos/all
// @access  Private/RescueTeam
const getRescueAllSOS = async (req, res) => {
    try {
        const sosRequests = await SOS.find()
            .populate('citizen', 'name email phone')
            .populate('assignedRescueTeam', 'name email')
            .sort({ createdAt: -1 });
        res.json(sosRequests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update SOS location (Citizen/Guest)
// @route   PUT /api/sos/:id/location
// @access  Public/Citizen
const updateSOSLocation = async (req, res) => {
    try {
        const { coordinates } = req.body;
        const sos = await SOS.findByIdAndUpdate(
            req.params.id,
            { $set: { "location.coordinates": coordinates } },
            { new: true, runValidators: false }
        );

        if (!sos) {
            return res.status(404).json({ message: 'SOS request not found' });
        }

        if (sos.status === 'Resolved') {
            return res.status(400).json({ message: 'SOS mission already resolved' });
        }

        res.json({ message: 'Location updated successfully', location: sos.location });
    } catch (error) {
        console.error('UpdateSOSLocation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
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
};

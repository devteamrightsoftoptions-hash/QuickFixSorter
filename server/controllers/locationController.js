const User = require('../models/User');

// @desc    Update user location with GPS coordinates
// @route   PUT /api/location/update
// @access  Private
const updateUserLocation = async (req, res) => {
    try {
        const { coordinates, accuracy, timestamp } = req.body;
        
        if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
            return res.status(400).json({ message: 'Invalid coordinates format. Expected [longitude, latitude]' });
        }

        const [longitude, latitude] = coordinates;
        
        // Validate coordinate ranges
        if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
            return res.status(400).json({ message: 'Invalid coordinate values' });
        }

        const updateData = {
            location: {
                type: 'Point',
                coordinates: [longitude, latitude],
                accuracy: accuracy || null,
                timestamp: timestamp || new Date()
            }
        };

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            { new: true, runValidators: false }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            message: 'Location updated successfully',
            location: user.location
        });
    } catch (error) {
        console.error('UpdateUserLocation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's current location
// @route   GET /api/location/current
// @access  Private
const getCurrentLocation = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('location');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            location: user.location
        });
    } catch (error) {
        console.error('GetCurrentLocation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get nearby rescue teams for a given location
// @route   GET /api/location/nearby-teams
// @access  Private
const getNearbyTeams = async (req, res) => {
    try {
        const { longitude, latitude, maxDistance = 15000 } = req.query; // Default 15km

        if (!longitude || !latitude) {
            return res.status(400).json({ message: 'Longitude and latitude are required' });
        }

        const rescueTeams = await User.find({
            role: { $in: ['RescueTeam', 'Officer'] },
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
        }).select('name email phone role location isAvailable');

        res.json({
            count: rescueTeams.length,
            teams: rescueTeams
        });
    } catch (error) {
        console.error('GetNearbyTeams Error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    updateUserLocation,
    getCurrentLocation,
    getNearbyTeams
};

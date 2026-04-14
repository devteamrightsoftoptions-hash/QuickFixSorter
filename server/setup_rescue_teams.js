const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function setup() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Cleanup previous test teams
        await User.deleteMany({ email: /test_rescue_.*@example.com/ });

        // Team Near Delhi
        await User.create({
            name: 'Rescue Team DELHI_NEAR',
            email: `test_rescue_near_${Date.now()}@example.com`,
            password: 'password123',
            role: 'RescueTeam',
            phone: '1111111111',
            city: 'Delhi',
            isAvailable: true,
            location: {
                type: 'Point',
                coordinates: [77.1000, 28.5000] // [lng, lat]
            }
        });

        // Team Far (Mumbai)
        await User.create({
            name: 'Rescue Team MUMBAI_FAR',
            email: `test_rescue_far_${Date.now()}@example.com`,
            password: 'password123',
            role: 'RescueTeam',
            phone: '2222222222',
            city: 'Mumbai',
            isAvailable: true,
            location: {
                type: 'Point',
                coordinates: [72.8777, 19.0760] // [lng, lat]
            }
        });

        console.log('Test Rescue Teams created successfully.');

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error during setup:', err);
    }
}

setup();

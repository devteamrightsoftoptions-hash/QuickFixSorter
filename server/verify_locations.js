const mongoose = require('mongoose');
const User = require('./models/User');
const SOS = require('./models/SOS');
require('dotenv').config();

async function runVerification() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Cleanup previous test data
        await User.deleteMany({ email: /test_rescue_.*@example.com/ });
        await SOS.deleteMany({ description: /TEST_VERIFY/ });

        // 1. Create two Rescue Teams
        // Team A: Near Delhi (e.g., [77.1000, 28.5000])
        const teamA = await User.create({
            name: 'Rescue Team Near',
            email: `test_rescue_near_${Date.now()}@example.com`,
            password: 'password123',
            role: 'RescueTeam',
            phone: '1111111111',
            city: 'Delhi',
            location: {
                type: 'Point',
                coordinates: [77.1000, 28.5000]
            }
        });

        // Team B: Far from Delhi (e.g., [72.8777, 19.0760] - Mumbai)
        const teamB = await User.create({
            name: 'Rescue Team Far',
            email: `test_rescue_far_${Date.now()}@example.com`,
            password: 'password123',
            role: 'RescueTeam',
            phone: '2222222222',
            city: 'Mumbai',
            location: {
                type: 'Point',
                coordinates: [72.8777, 19.0760]
            }
        });

        console.log(`Created Teams: A(Near) at [77.1, 28.5], B(Far) at [72.87, 19.07]`);

        // 2. Mock 'createSOS' logic (we'll just call it if we had a request object, but let's test the query logic directly or via a mock trigger)
        // Simulate SOS at [77.2090, 28.6139] (Delhi)
        const sosCoords = [77.2090, 28.6139];

        console.log(`Searching for nearest team to ${sosCoords}...`);
        const availableTeams = await User.find({
            role: { $in: ['RescueTeam', 'Officer'] },
            isAvailable: true,
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: sosCoords
                    },
                    $maxDistance: 100000 // 100km
                }
            }
        }).limit(5);

        if (availableTeams.length > 0) {
            const assigned = availableTeams[0];
            console.log(`PASS: Assigned nearest team: ${assigned.name} (Expected: Rescue Team Near)`);
            if (assigned._id.toString() === teamA._id.toString()) {
                console.log('Verification Success: Closer team was prioritized.');
            } else {
                console.log('Verification Failure: Incorrect team assigned.');
            }
        } else {
            console.log('Verification Failure: No teams found.');
        }

        // 3. Test Fallback
        console.log('Testing fallback logic (remote location)...');
        const remoteCoords = [0, 0];
        const remoteTeams = await User.find({
            role: { $in: ['RescueTeam', 'Officer'] },
            isAvailable: true,
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: remoteCoords
                    },
                    $maxDistance: 100000
                }
            }
        }).limit(1);

        if (remoteTeams.length === 0) {
            console.log('PASS: Correctly reported no teams for remote location.');
        } else {
            console.log('FAIL: Unexpectedly found teams for remote location.');
        }

        // Cleanup
        await User.findByIdAndDelete(teamA._id);
        await User.findByIdAndDelete(teamB._id);

        console.log('Verification Script Finished.');
        await mongoose.disconnect();
    } catch (err) {
        console.error('Error during verification:', err);
        process.exit(1);
    }
}

runVerification();

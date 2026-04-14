const mongoose = require('mongoose');
const User = require('./models/User');
const SOS = require('./models/SOS');
require('dotenv').config();

async function verifySOSLogic() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const testCity = 'TestCity' + Date.now();
        const otherCity = 'OtherCity' + Date.now();

        // 1. Create a Rescue Team in TestCity
        const rescueTeam = await User.create({
            name: 'Rescue Team A',
            email: `teamA_${Date.now()}@test.com`,
            password: 'password123',
            role: 'RescueTeam',
            phone: '1234567890',
            city: testCity,
            isAvailable: true
        });
        console.log(`Created Rescue Team in ${testCity}: ${rescueTeam._id}`);

        // 2. Mock 'createSOS' behavior for TestCity (Found Team)
        console.log('\n--- Scenario 1: SOS in city with available team ---');
        const detectedCity1 = testCity;
        const availableTeams1 = await User.find({
            role: { $in: ['RescueTeam', 'Officer'] },
            isAvailable: true,
            city: detectedCity1
        });

        if (availableTeams1.length > 0) {
            const assignedTeam1 = availableTeams1[0];
            console.log(`PASS: Found ${availableTeams1.length} teams in ${detectedCity1}. Nearest assigned: ${assignedTeam1.name}`);
        } else {
            console.log(`FAIL: Expected to find team in ${detectedCity1}`);
        }

        // 3. Mock 'createSOS' behavior for OtherCity (No Team)
        console.log('\n--- Scenario 2: SOS in city with NO available team ---');
        const detectedCity2 = otherCity;
        const availableTeams2 = await User.find({
            role: { $in: ['RescueTeam', 'Officer'] },
            isAvailable: true,
            city: detectedCity2
        });

        if (availableTeams2.length === 0) {
            const fallbackMessage = `No Rescue Team Available in your city. Please contact local authorities via 112.`;
            console.log(`PASS: Correctly reported no teams in ${detectedCity2}. Message: "${fallbackMessage}"`);
        } else {
            console.log(`FAIL: Expected no teams in ${detectedCity2}, but found ${availableTeams2.length}`);
        }

        // 4. Test Visibility logic (getActiveSOS mock)
        console.log('\n--- Scenario 3: Visibility Logic ---');
        const mockSOS = await SOS.create({
            emergencyType: 'Medical',
            description: 'Test SOS in TestCity',
            location: { type: 'Point', coordinates: [0, 0], address: 'Test Addr' },
            city: testCity,
            status: 'Active'
        });

        const teamCityQuery = {
            status: { $in: ['Active', 'Assigned', 'Responding'] },
            isResolved: false,
            city: rescueTeam.city
        };
        const visibleSOS = await SOS.find(teamCityQuery);
        const isVisibleToTeam = visibleSOS.some(s => s._id.toString() === mockSOS._id.toString());
        console.log(`SOS in ${testCity} visible to team in ${rescueTeam.city}: ${isVisibleToTeam ? 'YES (PASS)' : 'NO (FAIL)'}`);

        const otherTeamCityQuery = {
            status: { $in: ['Active', 'Assigned', 'Responding'] },
            isResolved: false,
            city: 'NonExistentCity'
        };
        const visibleSOSOther = await SOS.find(otherTeamCityQuery);
        const isVisibleToOther = visibleSOSOther.some(s => s._id.toString() === mockSOS._id.toString());
        console.log(`SOS in ${testCity} visible to team in NonExistentCity: ${isVisibleToOther ? 'YES (FAIL)' : 'NO (PASS)'}`);

        // Cleanup
        await User.findByIdAndDelete(rescueTeam._id);
        await SOS.findByIdAndDelete(mockSOS._id);

        console.log('\nVerification Complete.');
        await mongoose.disconnect();
    } catch (error) {
        console.error('Verification Error:', error);
        process.exit(1);
    }
}

verifySOSLogic();

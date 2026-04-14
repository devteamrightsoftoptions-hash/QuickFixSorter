const mongoose = require('mongoose');
const SOS = require('./models/SOS');
const User = require('./models/User');
require('dotenv').config();

async function debugSOS() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const ids = ['69d4be97bc9f6cd9f2dea4dd', '69d4bfa6bc9f6cd9f2dea555'];

        for (const id of ids) {
            console.log(`\n--- SOS ID: ${id} ---`);
            const sos = await SOS.findById(id).populate('assignedRescueTeam', 'name email role');
            if (sos) {
                console.log('Status:', sos.status);
                console.log('City:', sos.city);
                console.log('Assigned Team:', sos.assignedRescueTeam ? `${sos.assignedRescueTeam.name} (${sos.assignedRescueTeam._id})` : 'NONE');
                console.log('Citizen:', sos.citizen);
            } else {
                console.log('NOT FOUND');
            }
        }

        console.log('\n--- Checking User "Team Alpha" ---');
        const teamAlpha = await User.findOne({ name: 'Team Alpha' });
        if (teamAlpha) {
            console.log('Name:', teamAlpha.name);
            console.log('ID:', teamAlpha._id);
            console.log('Role:', teamAlpha.role);
        } else {
            console.log('Team Alpha NOT FOUND');
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

debugSOS();

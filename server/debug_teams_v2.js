const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function checkTeams() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected!');

        const teams = await User.find({ role: 'RescueTeam' });
        console.log(`Found ${teams.length} rescue teams.`);

        teams.forEach(t => {
            console.log(`- ${t.name} (City: ${t.city})`);
            console.log(`  Available: ${t.isAvailable}`);
            console.log(`  Coordinates: [${t.location.coordinates}]`);
        });

        await mongoose.disconnect();
        console.log('Disconnected.');
    } catch (err) {
        console.error('DEBUG ERROR:', err);
    }
}

checkTeams();

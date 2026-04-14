const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function checkTeams() {
    await mongoose.connect(process.env.MONGO_URI);
    const teams = await User.find({ role: 'RescueTeam' });
    console.log('--- Rescue Teams Found ---');
    teams.forEach(t => {
        console.log(`Name: ${t.name}, City: ${t.city}, Available: ${t.isAvailable}, Coords: ${t.location.coordinates}`);
    });
    process.exit(0);
}

checkTeams();

const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function checkKochiTeams() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const teams = await User.find({ role: { $in: ['RescueTeam', 'Officer'] } });
        console.log('\n--- All Potential Responders ---');
        teams.forEach(t => {
            console.log(`Name: ${t.name}, Role: ${t.role}, City: "${t.city}", Available: ${t.isAvailable}`);
        });

        const kochiTeams = teams.filter(t => t.city && t.city.toLowerCase().includes('kochi'));
        console.log(`\nFound ${kochiTeams.length} teams related to "Kochi"`);

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkKochiTeams();

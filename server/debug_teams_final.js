const mongoose = require('mongoose');
const User = require('./models/User');
const fs = require('fs');
require('dotenv').config();

async function checkTeams() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const teams = await User.find({ role: 'RescueTeam' });
        const output = teams.map(t => ({
            name: t.name,
            city: t.city,
            isAvailable: t.isAvailable,
            coordinates: t.location.coordinates
        }));
        fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/brain/f416fca7-0032-4bd4-a6bc-daca038e6eee/debug_output.json', JSON.stringify(output, null, 2));
        await mongoose.disconnect();
    } catch (err) {
        fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/brain/f416fca7-0032-4bd4-a6bc-daca038e6eee/debug_error.txt', err.stack);
    }
}

checkTeams();

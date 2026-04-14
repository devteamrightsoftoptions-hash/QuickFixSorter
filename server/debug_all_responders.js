const mongoose = require('mongoose');
const User = require('./models/User');
const fs = require('fs');
require('dotenv').config();

async function checkAll() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({ role: { $in: ['RescueTeam', 'Officer'] } }).select('name role city isAvailable location');
        const output = users.map(u => ({
            name: u.name,
            role: u.role,
            city: u.city,
            isAvailable: u.isAvailable,
            coordinates: u.location.coordinates
        }));
        fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/brain/f416fca7-0032-4bd4-a6bc-daca038e6eee/all_responders.json', JSON.stringify(output, null, 2));
        await mongoose.disconnect();
    } catch (err) {
        fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/brain/f416fca7-0032-4bd4-a6bc-daca038e6eee/all_responders_error.txt', err.stack);
    }
}

checkAll();

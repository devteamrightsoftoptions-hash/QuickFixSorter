const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function getCitizenToken() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const citizen = await User.findOne({ role: 'Citizen' });
        if (citizen) {
            const jwt = require('jsonwebtoken');
            const token = jwt.sign(
                { id: citizen._id, role: citizen.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );
            console.log('Citizen token:', token);
            return token;
        } else {
            console.log('No citizen found.');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

getCitizenToken();

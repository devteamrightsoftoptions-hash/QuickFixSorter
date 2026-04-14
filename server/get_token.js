const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const getOfficerToken = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        // Find an officer user
        const officer = await User.findOne({ role: 'Officer' });
        console.log('Found officer:', officer ? officer.name : 'No officer found');
        
        if (officer) {
            // Generate a JWT token for the officer
            const jwt = require('jsonwebtoken');
            const token = jwt.sign(
                { id: officer._id, role: officer.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );
            console.log('Officer token:', token);
            return token;
        }
        
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

getOfficerToken();

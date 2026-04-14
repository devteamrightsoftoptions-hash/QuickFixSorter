const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const testUserCreation = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Test creating a user with city
        const testUser = {
            name: 'Test Officer',
            email: 'testofficer@example.com',
            password: 'password123',
            role: 'Officer',
            phone: '1234567890',
            city: 'Pune',
            department: null // Will be set later
        };

        console.log('Creating test user with city:', testUser.city);
        
        const user = await User.create(testUser);
        console.log('User created successfully:', user._id);
        console.log('User city:', user.city);

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

testUserCreation();

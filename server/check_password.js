const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('Error connecting to MongoDB:', err.message);
        process.exit(1);
    }
};

const checkOfficerPassword = async () => {
    await connectDB();

    try {
        const User = mongoose.model('User', new mongoose.Schema({
            name: String,
            email: String,
            password: String,
            role: String
        }));

        const officer = await User.findOne({ email: 'lakshminairkalleri@gmail.com' });

        if (!officer) {
            console.log('Officer not found');
            return;
        }

        console.log('Officer found:', officer.name);
        console.log('Email:', officer.email);
        console.log('Role:', officer.role);
        console.log('Has password:', !!officer.password);
        console.log('Password (hashed):', officer.password ? officer.password.substring(0, 20) + '...' : 'None');

        // Test common passwords
        const testPasswords = ['password123', 'Password123', '123456', 'lakshmi123', 'officer123'];

        for (const pwd of testPasswords) {
            const isMatch = await bcrypt.compare(pwd, officer.password);
            if (isMatch) {
                console.log(`\n✓ Password found: "${pwd}"`);
                break;
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.disconnect();
    }
};

checkOfficerPassword();

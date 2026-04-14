
const mongoose = require('mongoose');
const SOS = require('./models/SOS');
const User = require('./models/User');
require('dotenv').config();

const fixSOSData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const citizen = await User.findOne({ role: 'Citizen' });
        console.log('Found citizen:', citizen ? citizen.name : 'No citizen found');

        if (!citizen) {
            console.log('Creating a test citizen...');
            const testCitizen = await User.create({
                name: 'Test Citizen',
                email: 'citizen@test.com',
                password: 'password123',
                role: 'Citizen',
                phone: '1234567890'
            });
            console.log('Created test citizen:', testCitizen._id);
        }

      
        const allSOS = await SOS.find();
        console.log('Total SOS records:', allSOS.length);

        
        for (const sos of allSOS) {
            if (!sos.citizen || sos.citizen.toString().length < 10) {
                const validCitizen = await User.findOne({ role: 'Citizen' });
                if (validCitizen) {
                    sos.citizen = validCitizen._id;
                    await sos.save();
                    console.log('Updated SOS:', sos._id);
                }
            }
        }

       
        const activeSOS = await SOS.find({ 
            status: { $in: ['Active', 'Assigned', 'Responding'] },
            citizen: { $exists: true }
        }).populate('citizen', 'name phone');
        
        console.log('Active SOS with valid citizens:', activeSOS.length);
        activeSOS.forEach(sos => {
            console.log(`- ${sos.emergencyType}: ${sos.citizen?.name || 'Unknown'}`);
        });

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

fixSOSData();

const mongoose = require('mongoose');
const SOS = require('./models/SOS');
require('dotenv').config();

const testSOS = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if SOS records exist
        const sosCount = await SOS.countDocuments();
        console.log('Total SOS records:', sosCount);

        // Get active SOS
        const activeSOS = await SOS.find({ status: { $in: ['Active', 'Assigned', 'Responding'] } });
        console.log('Active SOS:', activeSOS.length);

        // If no SOS records, create a test one
        if (sosCount === 0) {
            const testSOS = await SOS.create({
                citizen: new mongoose.Types.ObjectId(), // dummy ID
                emergencyType: 'Medical',
                description: 'Test emergency - person feeling unwell',
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139], // Delhi coordinates
                    address: 'Test Location, Delhi'
                },
                priority: 'High',
                status: 'Active'
            });
            console.log('Created test SOS:', testSOS._id);
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

testSOS();

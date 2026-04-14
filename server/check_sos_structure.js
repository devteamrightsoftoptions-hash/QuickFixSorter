const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/quickfix').then(() => {
    console.log('Connected to MongoDB');
    checkSOSData();
}).catch(err => {
    console.error('MongoDB connection error:', err);
    console.log('Please make sure MongoDB is running on localhost:27017');
});

async function checkSOSData() {
    try {
        console.log('\n=== Checking Current SOS Data Structure ===');

        // Check if SOS collection exists and get sample data
        const SOS = require('./models/SOS');
        const User = require('./models/User');

        // Count total SOS alerts
        const totalSOS = await SOS.countDocuments();
        console.log(`\nTotal SOS alerts in database: ${totalSOS}`);

        // Get sample SOS data
        const sampleSOS = await SOS.findOne().populate('citizen', 'name email gender');
        
        if (sampleSOS) {
            console.log('\nSample SOS structure:');
            console.log('- Emergency Type:', sampleSOS.emergencyType);
            console.log('- Status:', sampleSOS.status);
            console.log('- Priority:', sampleSOS.priority);
            console.log('- Citizen Name:', sampleSOS.citizen?.name);
            console.log('- Citizen Gender:', sampleSOS.citizen?.gender);
            console.log('- Assigned Rescue Team:', sampleSOS.assignedRescueTeam);
            console.log('- Notes Count:', sampleSOS.notes?.length || 0);
        }

        // Check user data
        const totalUsers = await User.countDocuments();
        console.log(`\nTotal users in database: ${totalUsers}`);

        // Count users by gender
        const genderCounts = await User.aggregate([
            {
                $group: {
                    _id: '$gender',
                    count: { $sum: 1 }
                }
            }
        ]);

        console.log('\nUsers by gender:');
        genderCounts.forEach(item => {
            console.log(`- ${item._id || 'Not specified'}: ${item.count}`);
        });

        // Count rescue team members by gender
        const rescueTeamCounts = await User.aggregate([
            { $match: { role: 'RescueTeam' } },
            {
                $group: {
                    _id: '$gender',
                    count: { $sum: 1 }
                }
            }
        ]);

        console.log('\nRescue team members by gender:');
        rescueTeamCounts.forEach(item => {
            console.log(`- ${item._id || 'Not specified'}: ${item.count}`);
        });

        // Check for women-related SOS types
        const womenRelatedSOS = await SOS.countDocuments({
            emergencyType: { $in: ['Women Safety', 'Harassment', 'Domestic Violence'] }
        });

        console.log(`\nWomen-related SOS alerts: ${womenRelatedSOS}`);

        console.log('\n=== SOS Data Structure Check Complete ===');

    } catch (error) {
        console.error('Error checking SOS data:', error);
    } finally {
        mongoose.connection.close();
        console.log('\nMongoDB connection closed');
    }
}

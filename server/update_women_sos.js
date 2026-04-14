const mongoose = require('mongoose');
const User = require('./models/User');
const SOS = require('./models/SOS');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/quickfix').then(() => {
    console.log('Connected to MongoDB');
    updateWomenSOSData();
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

async function updateWomenSOSData() {
    try {
        console.log('=== Updating Women SOS Data ===');

        // 1. Update existing users with gender field
        console.log('\n1. Updating users with gender field...');
        const userUpdateResult = await User.updateMany(
            { gender: { $exists: false } },
            { $set: { gender: 'Other' } }
        );
        console.log(`Updated ${userUpdateResult.modifiedCount} users with gender field`);

        // 2. Create sample women's SOS alerts
        console.log('\n2. Creating sample women\'s SOS alerts...');
        
        // Find female users or create sample data
        const femaleUsers = await User.find({ gender: 'Female' }).limit(5);
        
        if (femaleUsers.length === 0) {
            console.log('No female users found. Creating sample female users...');
            
            // Create sample female users
            const sampleFemaleUsers = [
                {
                    name: 'Priya Sharma',
                    email: 'priya.s@example.com',
                    password: 'password123',
                    phone: '9876543210',
                    role: 'Citizen',
                    gender: 'Female',
                    city: 'Delhi'
                },
                {
                    name: 'Anita Kumar',
                    email: 'anita.k@example.com',
                    password: 'password123',
                    phone: '9876543211',
                    role: 'Citizen',
                    gender: 'Female',
                    city: 'Mumbai'
                },
                {
                    name: 'Sunita Patel',
                    email: 'sunita.p@example.com',
                    password: 'password123',
                    phone: '9876543212',
                    role: 'Citizen',
                    gender: 'Female',
                    city: 'Delhi'
                }
            ];
            
            const createdUsers = await User.insertMany(sampleFemaleUsers);
            console.log(`Created ${createdUsers.length} sample female users`);
            
            // Use created users for SOS alerts
            femaleUsers.push(...createdUsers);
        }

        // 3. Create sample women's safety SOS alerts
        const womenSOSAlerts = [
            {
                citizen: femaleUsers[0]?._id,
                emergencyType: 'Women Safety',
                description: 'Feeling unsafe while walking home alone at night. Need immediate assistance.',
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139], // Delhi coordinates
                    address: 'Connaught Place, New Delhi'
                },
                priority: 'Critical',
                status: 'Active'
            },
            {
                citizen: femaleUsers[1]?._id,
                emergencyType: 'Harassment',
                description: 'Being harassed by unknown individuals in public transport. Need help.',
                location: {
                    type: 'Point',
                    coordinates: [72.8777, 19.0760], // Mumbai coordinates
                    address: 'VT Station, Mumbai'
                },
                priority: 'High',
                status: 'Responding'
            },
            {
                citizen: femaleUsers[2]?._id,
                emergencyType: 'Domestic Violence',
                description: 'Domestic dispute escalating. Need immediate police intervention.',
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139], // Delhi coordinates
                    address: 'Lajpat Nagar, New Delhi'
                },
                priority: 'Critical',
                status: 'Resolved',
                resolvedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                notes: [{
                    author: null,
                    note: 'Police team arrived and resolved the situation safely. Victim provided with necessary support.',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
                }]
            },
            {
                citizen: femaleUsers[0]?._id,
                emergencyType: 'Crime',
                description: 'Woman being followed by suspicious individuals. Need immediate backup.',
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139], // Delhi coordinates
                    address: 'Karol Bagh, New Delhi'
                },
                priority: 'High',
                status: 'Assigned'
            }
        ];

        // Clear existing women's SOS alerts and create new ones
        await SOS.deleteMany({
            emergencyType: { $in: ['Women Safety', 'Harassment', 'Domestic Violence'] }
        });

        const createdSOS = await SOS.insertMany(womenSOSAlerts.filter(sos => sos.citizen));
        console.log(`Created ${createdSOS.length} women\'s safety SOS alerts`);

        // 4. Create female rescue team members
        console.log('\n3. Creating female rescue team members...');
        
        const femaleRescueTeam = [
            {
                name: 'Officer Meera Reddy',
                email: 'meera.r@rescue.com',
                password: 'password123',
                phone: '9812345678',
                role: 'RescueTeam',
                gender: 'Female',
                city: 'Delhi',
                isAvailable: true,
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139]
                }
            },
            {
                name: 'Officer Anita Deshmukh',
                email: 'anita.d@rescue.com',
                password: 'password123',
                phone: '9812345679',
                role: 'RescueTeam',
                gender: 'Female',
                city: 'Mumbai',
                isAvailable: true,
                location: {
                    type: 'Point',
                    coordinates: [72.8777, 19.0760]
                }
            },
            {
                name: 'Officer Sunita Rao',
                email: 'sunita.r@rescue.com',
                password: 'password123',
                phone: '9812345680',
                role: 'RescueTeam',
                gender: 'Female',
                city: 'Delhi',
                isAvailable: false,
                location: {
                    type: 'Point',
                    coordinates: [77.2090, 28.6139]
                }
            }
        ];

        // Clear existing female rescue team members and create new ones
        await User.deleteMany({ 
            role: 'RescueTeam', 
            gender: 'Female' 
        });

        const createdRescueTeam = await User.insertMany(femaleRescueTeam);
        console.log(`Created ${createdRescueTeam.length} female rescue team members`);

        // 5. Assign some SOS alerts to female rescue team members
        console.log('\n4. Assigning SOS alerts to female rescue team members...');
        
        for (let i = 0; i < Math.min(createdSOS.length, createdRescueTeam.length); i++) {
            if (createdSOS[i].status === 'Assigned' || createdSOS[i].status === 'Responding') {
                await SOS.findByIdAndUpdate(createdSOS[i]._id, {
                    assignedRescueTeam: createdRescueTeam[i]._id
                });
                console.log(`Assigned SOS ${createdSOS[i]._id} to ${createdRescueTeam[i].name}`);
            }
        }

        console.log('\n=== Women SOS Data Update Complete ===');
        console.log('Summary:');
        console.log(`- Updated ${userUpdateResult.modifiedCount} users with gender field`);
        console.log(`- Created ${createdSOS.length} women\'s safety SOS alerts`);
        console.log(`- Created ${createdRescueTeam.length} female rescue team members`);
        console.log('- SOS alerts assigned to female responders where applicable');

    } catch (error) {
        console.error('Error updating women SOS data:', error);
    } finally {
        mongoose.connection.close();
        console.log('\nMongoDB connection closed');
    }
}

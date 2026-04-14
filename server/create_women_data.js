const mongoose = require('mongoose');
const User = require('./models/User');
const SOS = require('./models/SOS');

mongoose.connect('mongodb://localhost:27017/quickfix').then(async () => {
    console.log('Connected to MongoDB');
    
    try {
        // Create sample female users
        const femaleUsers = await User.find({ gender: 'Female' });
        
        if (femaleUsers.length === 0) {
            const women = [
                { name: 'Priya Sharma', email: 'priya@example.com', phone: '9876543210', role: 'Citizen', gender: 'Female', city: 'Delhi', password: 'password123' },
                { name: 'Anita Kumar', email: 'anita@example.com', phone: '9876543211', role: 'Citizen', gender: 'Female', city: 'Mumbai', password: 'password123' }
            ];
            await User.insertMany(women);
            console.log('Created female users');
        }
        
        // Get female users
        const users = await User.find({ gender: 'Female' });
        
        // Create women's SOS alerts
        const womenSOS = [
            {
                citizen: users[0]._id,
                emergencyType: 'Women Safety',
                description: 'Feeling unsafe while walking home alone',
                location: { type: 'Point', coordinates: [77.2090, 28.6139], address: 'Delhi' },
                priority: 'Critical',
                status: 'Active'
            },
            {
                citizen: users[1]._id,
                emergencyType: 'Harassment',
                description: 'Being harassed in public place',
                location: { type: 'Point', coordinates: [72.8777, 19.0760], address: 'Mumbai' },
                priority: 'High',
                status: 'Responding'
            }
        ];
        
        await SOS.insertMany(womenSOS);
        console.log('Created women SOS alerts');
        
        // Create female rescue team
        const rescueTeam = [
            { name: 'Officer Meera', email: 'meera@rescue.com', phone: '9812345678', role: 'RescueTeam', gender: 'Female', city: 'Delhi', password: 'password123' }
        ];
        
        await User.insertMany(rescueTeam);
        console.log('Created female rescue team');
        
    } catch (error) {
        console.error('Error:', error);
    }
    
    mongoose.connection.close();
}).catch(console.error);

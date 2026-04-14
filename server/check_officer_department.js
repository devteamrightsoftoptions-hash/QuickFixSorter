const mongoose = require('mongoose');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
require('dotenv').config();

const checkOfficerDepartment = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find officers
        const officers = await User.find({ role: 'Officer' });
        console.log('Found', officers.length, 'officers:');
        
        officers.forEach(officer => {
            console.log(`- ${officer.name} (${officer.email})`);
            console.log(`  Department: ${officer.department || 'None'}`);
            console.log(`  City: ${officer.city || 'None'}`);
            console.log(`  _id: ${officer._id}`);
            console.log('');
        });

        // Find complaints and check their departments
        const complaints = await Complaint.find({}).populate('department', 'name');
        console.log('\nComplaints and their departments:');
        
        complaints.forEach(complaint => {
            console.log(`- Complaint: ${complaint.title}`);
            console.log(`  Department: ${complaint.department?.name || 'None'} (${complaint.department})`);
            console.log(`  Assigned Officer: ${complaint.assignedOfficer || 'None'}`);
            console.log('');
        });

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

checkOfficerDepartment();

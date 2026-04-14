const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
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

const checkData = async () => {
    await connectDB();

    try {
        // 1. Get Officer 'Lakshmi'
        const User = mongoose.model('User', new mongoose.Schema({ name: String, role: String, department: mongoose.Schema.Types.ObjectId, email: String }));
        const Department = mongoose.model('Department', new mongoose.Schema({ name: String }));
        const Complaint = mongoose.model('Complaint', new mongoose.Schema({ title: String, department: mongoose.Schema.Types.ObjectId, status: String, citizen: mongoose.Schema.Types.ObjectId }));

        const officer = await User.findOne({ email: /lakshmi/i });
        if (!officer) {
            console.log('Officer Lakshmi NOT FOUND');
        } else {
            console.log('\n--- Officer Details ---');
            console.log(`Name: ${officer.name}`);
            console.log(`Role: ${officer.role}`);
            console.log(`Department ID: ${officer.department}`);

            if (officer.department) {
                const dept = await Department.findById(officer.department);
                console.log(`Department Name: ${dept ? dept.name : 'Unknown'}`);
            }
        }

        // 2. Get All Complaints
        const complaints = await Complaint.find({});
        console.log(`\n--- Total Complaints: ${complaints.length} ---`);

        for (const c of complaints) {
            console.log(`\nID: ${c._id}`);
            console.log(`Title: ${c.title}`);
            console.log(`Department ID: ${c.department}`);
            console.log(`Citizen ID: ${c.citizen}`);

            if (officer && officer.department && c.department) {
                const isMatch = c.department.toString() === officer.department.toString();
                console.log(`Matches Officer Dept? ${isMatch ? 'YES' : 'NO'}`);
            }
        }

    } catch (error) {
        console.error('Error checking data:', error);
    } finally {
        mongoose.disconnect();
    }
};

checkData();

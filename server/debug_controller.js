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

const debugControllerLogic = async () => {
    await connectDB();

    try {
        console.log('--- Models ---');
        // Define models locally to simulate what happens if they are not loaded, or load them from files if possible
        // But for this test, let's use the actual files if we can, or redefine schemas to match

        const Complaint = require('./models/Complaint');
        const Department = require('./models/Department');
        const User = require('./models/User');

        console.log('Models loaded successfully');

        // Check Officer Lakshmi
        const officer = await User.findOne({ email: 'lakshminairkalleri@gmail.com' });
        if (!officer) {
            console.log('Officer not found');
            return;
        }

        console.log(`Officer Found: ${officer.name}, Dept: ${officer.department}`);

        if (!officer.department) {
            console.log('Officer has no department');
            return;
        }

        const departmentId = officer.department;
        console.log(`Department ID: ${departmentId}`);

        // Simulate Controller Logic
        const department = await Department.findById(departmentId);
        const departmentName = department ? department.name : 'Unknown Department';
        console.log(`Department Name: ${departmentName}`);

        const totalComplaints = await Complaint.countDocuments({ department: departmentId });
        console.log(`Total: ${totalComplaints}`);

        const pendingComplaints = await Complaint.countDocuments({ department: departmentId, status: 'Pending' });
        const activeComplaints = await Complaint.countDocuments({ department: departmentId, status: { $in: ['In Progress', 'Assigned'] } });
        const resolvedComplaints = await Complaint.countDocuments({ department: departmentId, status: 'Resolved' });

        console.log('Stats:', { totalComplaints, pendingComplaints, activeComplaints, resolvedComplaints });

        const recentActivity = await Complaint.find({ department: departmentId })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title status createdAt location priority category');

        console.log('Recent Activity:', recentActivity);

    } catch (error) {
        console.error('Error in controller logic:', error);
    } finally {
        mongoose.disconnect();
    }
};

debugControllerLogic();

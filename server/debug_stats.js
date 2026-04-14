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

const debugStats = async () => {
    await connectDB();

    try {
        const Complaint = mongoose.model('Complaint', new mongoose.Schema({ title: String, department: mongoose.Schema.Types.ObjectId, status: String }));

        // This is the officer's department ID from previous debug
        const deptId = '6992e7c1c64bc7a6bf8ba2d6';

        console.log(`Checking stats for Department: ${deptId}`);

        const total = await Complaint.countDocuments({ department: deptId });
        const pending = await Complaint.countDocuments({ department: deptId, status: 'Pending' });
        const active = await Complaint.countDocuments({ department: deptId, status: { $in: ['In Progress', 'Assigned'] } });
        const resolved = await Complaint.countDocuments({ department: deptId, status: 'Resolved' });

        console.log('--- DB STATS ---');
        console.log(`Total: ${total}`);
        console.log(`Pending: ${pending}`);
        console.log(`Active (In Progress/Assigned): ${active}`);
        console.log(`Resolved: ${resolved}`);

        const allComplaints = await Complaint.find({ department: deptId });
        console.log('\n--- ALL COMPLAINTS IN DEPT ---');
        allComplaints.forEach(c => {
            console.log(`- ${c.title}: [${c.status}]`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.disconnect();
    }
};

debugStats();

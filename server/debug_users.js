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

const checkUsers = async () => {
    await connectDB();

    try {
        const User = mongoose.model('User', new mongoose.Schema({ name: String, email: String, role: String, department: mongoose.Schema.Types.ObjectId }));
        const Department = mongoose.model('Department', new mongoose.Schema({ name: String }));

        const users = await User.find({});
        console.log(`\n--- Total Users: ${users.length} ---`);

        for (const u of users) {
            let deptName = 'N/A';
            if (u.department) {
                const d = await Department.findById(u.department);
                deptName = d ? d.name : 'Unknown';
            }
            console.log(`\nName: ${u.name}`);
            console.log(`Email: ${u.email}`);
            console.log(`Role: ${u.role}`);
            console.log(`Department: ${deptName} (${u.department})`);
        }

    } catch (error) {
        console.error('Error checking users:', error);
    } finally {
        mongoose.disconnect();
    }
};

checkUsers();

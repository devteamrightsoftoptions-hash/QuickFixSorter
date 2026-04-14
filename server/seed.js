




const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
};

const seedAdmin = async () => {
    await connectDB();

    const Department = require('./models/Department');

    
    let adminDept = await Department.findOne({ name: 'Administration' });
    if (!adminDept) {
        adminDept = await Department.create({
            name: 'Administration',
            description: 'System Administration and Oversight'
        });
        console.log('Administration Department Created');
    }


    const adminExists = await User.findOne({ email: 'admin@city.gov' });
    if (adminExists) {
        console.log('Admin user already exists');
        process.exit();
    }

    await User.create({
        name: 'System Admin',
        email: 'admin@city.gov',
        password: 'adminpassword123',
        role: 'Admin',
        phone: '1234567890',
        department: adminDept._id
    });

    console.log('Admin User Created');
    process.exit();
};

seedAdmin();

const mongoose = require('mongoose');
const Department = require('./models/Department');
require('dotenv').config();

const checkDepartments = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if departments exist
        const deptCount = await Department.countDocuments();
        console.log('Total departments:', deptCount);

        // Get all departments
        const departments = await Department.find({});
        console.log('Departments found:');
        departments.forEach(dept => {
            console.log(`- ${dept.name} (${dept._id}) - Active: ${dept.isActive}`);
        });

        // If no departments, create some test ones
        if (deptCount === 0) {
            console.log('Creating test departments...');
            const testDepts = [
                { name: 'Police Department', description: 'Law enforcement', city: 'Delhi' },
                { name: 'Fire Department', description: 'Fire safety and rescue', city: 'Delhi' },
                { name: 'Medical Department', description: 'Healthcare services', city: 'Delhi' },
                { name: 'Water Works', description: 'Water supply management', city: 'Delhi' },
                { name: 'Electricity Department', description: 'Power supply', city: 'Delhi' }
            ];

            for (const deptData of testDepts) {
                const dept = await Department.create(deptData);
                console.log('Created department:', dept.name);
            }
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

checkDepartments();

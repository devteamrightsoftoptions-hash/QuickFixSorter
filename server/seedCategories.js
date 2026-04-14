const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Department = require('./models/Department');
const Category = require('./models/Category');

dotenv.config({ path: './server/.env' });

const seedData = [
    {
        deptName: 'Water Works',
        deptDesc: 'Responsible for city water supply and maintenance',
        categories: ['Water Supply', 'Pipeline Leakage', 'Contaminated Water']
    },
    {
        deptName: 'Electricity Board',
        deptDesc: 'Manages power supply, street lights, and electrical infrastructure',
        categories: ['Electricity', 'Street Light Failure', 'Power Outage', 'Exposed Wiring']
    },
    {
        deptName: 'Health & Sanitation',
        deptDesc: 'Ensures public health, waste management, and cleanliness',
        categories: ['Sanitation', 'Garbage Collection', 'Public Toilet Maintenance', 'Pest Control']
    },
    {
        deptName: 'Transport',
        deptDesc: 'Oversees public transportation and traffic management',
        categories: ['Public Transport', 'Bus Stop Maintenance', 'Traffic Signal Fault']
    },
    {
        deptName: 'Horticulture',
        deptDesc: 'Maintains public parks, gardens, and green belts',
        categories: ['Parks & Recreation', 'Fallen Tree', 'Park Maintenance']
    },
    {
        deptName: 'Public Works Department',
        deptDesc: 'Responsible for roads, bridges, and public buildings',
        categories: ['Road', 'Potholes', 'Drainage Blockage', 'Footpath Repair']
    }
];

const seedCategories = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        for (const data of seedData) {
            // 1. Find or Create Department
            let department = await Department.findOne({ name: data.deptName });

            if (!department) {
                department = await Department.create({
                    name: data.deptName,
                    description: data.deptDesc
                });
                console.log(`Created Department: ${data.deptName}`);
            } else {
                console.log(`Department already exists: ${data.deptName}`);
            }

            // 2. Create Categories for this Department
            for (const catName of data.categories) {
                const categoryExists = await Category.findOne({ name: catName });

                if (!categoryExists) {
                    await Category.create({
                        name: catName,
                        description: `Issues related to ${catName}`,
                        type: 'Complaint',
                        department: department._id,
                        isActive: true
                    });
                    console.log(`  -> Created Category: ${catName}`);
                } else {
                    // Update department if missing or incorrect (optional fix)
                    if (!categoryExists.department) {
                        categoryExists.department = department._id;
                        await categoryExists.save();
                        console.log(`  -> Updated Category Department: ${catName}`);
                    } else {
                        console.log(`  -> Category already exists: ${catName}`);
                    }
                }
            }
        }

        console.log('Seeding Completed Successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedCategories();

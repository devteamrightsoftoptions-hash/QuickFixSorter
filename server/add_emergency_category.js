

const mongoose = require('mongoose');
const Category = require('./models/Category');
const Department = require('./models/Department');

const addEmergencyCategory = async () => {
    try {
      
        await mongoose.connect('mongodb://localhost:27017/quickfix');
        console.log('✅ Connected to MongoDB');


        let emergencyDepartment = await Department.findOne({ name: 'Emergency Services' });
        
        if (!emergencyDepartment) {
            emergencyDepartment = new Department({
                name: 'Emergency Services',
                description: 'Handles all emergency situations and SOS alerts',
                isActive: true
            });
            await emergencyDepartment.save();
            console.log('✅ Created Emergency Services department');
        }

      
        const existingCategory = await Category.findOne({ name: 'Emergency' });
        
        if (existingCategory) {
            console.log('⚠️ Emergency category already exists');
            console.log('   Current type:', existingCategory.type);
            
            if (existingCategory.type !== 'Complaint') {
                existingCategory.type = 'Both';
                await existingCategory.save();
                console.log('✅ Updated Emergency category to include SOS');
            }
        } else {
            // Create new Emergency category
            const emergencyCategory = new Category({
                name: 'Emergency',
                description: 'General emergency situations requiring immediate assistance',
                type: 'Both', 
                department: emergencyDepartment._id,
                isActive: true
            });
            
            await emergencyCategory.save();
            console.log('✅ Created Emergency category');
        }


        const sosCategories = await Category.find({ 
            $or: [{ type: 'SOS' }, { type: 'Both' }] 
        }).populate('department', 'name');
        
        console.log('\n📋 Available SOS Categories:');
        sosCategories.forEach((cat, index) => {
            console.log(`   ${index + 1}. ${cat.name} (${cat.type}) - Department: ${cat.department.name}`);
        });

        console.log('\n🎉 Emergency category setup completed!');
        
    } catch (error) {
        console.error('❌ Error setting up Emergency category:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
    }
};


addEmergencyCategory();

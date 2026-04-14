const mongoose = require('mongoose');
const EmergencyContact = require('./models/EmergencyContact');
const User = require('./models/User');
require('dotenv').config();

const emergencyContacts = [
    // Police Services
    {
        name: 'Police Emergency',
        number: '100',
        description: 'National Police Emergency Number',
        type: 'Police'
    },
    {
        name: 'Delhi Police Control Room',
        number: '011-23456789',
        description: 'Delhi Police Control Room for non-emergency inquiries',
        type: 'Police'
    },
    {
        name: 'Women Helpline',
        number: '1091',
        description: '24/7 Women Helpline for immediate assistance',
        type: 'Police'
    },
    {
        name: 'Child Helpline',
        number: '1098',
        description: 'Child protection and emergency services',
        type: 'Helpline'
    },

    // Medical Services
    {
        name: 'Ambulance Emergency',
        number: '108',
        description: 'National Ambulance Service for medical emergencies',
        type: 'Ambulance'
    },
    {
        name: 'AIIMS Emergency',
        number: '011-26588500',
        description: 'AIIMS Delhi Emergency Services',
        type: 'Ambulance'
    },
    {
        name: 'Apollo Hospital Emergency',
        number: '011-26925858',
        description: 'Apollo Hospitals Delhi Emergency Ward',
        type: 'Ambulance'
    },
    {
        name: 'Max Healthcare Emergency',
        number: '011-40555555',
        description: 'Max Healthcare Emergency Services Delhi',
        type: 'Ambulance'
    },

    // Fire Services
    {
        name: 'Fire Emergency',
        number: '101',
        description: 'National Fire Emergency Services',
        type: 'Fire'
    },
    {
        name: 'Delhi Fire Service',
        number: '011-22193332',
        description: 'Delhi Fire Service Headquarters',
        type: 'Fire'
    },

    // Disaster Management
    {
        name: 'National Disaster Management',
        number: '1078',
        description: 'National Disaster Response Force',
        type: 'Helpline'
    },
    {
        name: 'NDMA Control Room',
        number: '011-26701700',
        description: 'National Disaster Management Authority',
        type: 'Helpline'
    },

    // COVID and Health Helplines
    {
        name: 'COVID-19 Helpline',
        number: '1075',
        description: '24/7 COVID-19 Health Helpline',
        type: 'Helpline'
    },
    {
        name: 'Health Ministry Helpline',
        number: '011-23978046',
        description: 'Ministry of Health and Family Welfare',
        type: 'Helpline'
    },

    // Traffic and Road Safety
    {
        name: 'Traffic Police',
        number: '103',
        description: 'Traffic Police for road emergencies',
        type: 'Police'
    },
    {
        name: 'Highway Emergency',
        number: '1033',
        description: 'National Highway Emergency Services',
        type: 'Helpline'
    },

    // Utilities
    {
        name: 'Electricity Emergency',
        number: '1912',
        description: 'Power supply emergency and complaints',
        type: 'Helpline'
    },
    {
        name: 'Water Supply Emergency',
        number: '1916',
        description: 'Delhi Jal Board emergency water supply',
        type: 'Helpline'
    },
    {
        name: 'Gas Emergency',
        number: '1906',
        description: 'Gas leak and emergency services',
        type: 'Helpline'
    },

    // Cyber Crime
    {
        name: 'Cyber Crime Helpline',
        number: '155260',
        description: 'Cyber crime reporting and assistance',
        type: 'Police'
    },
    {
        name: 'Cyber Crime Cell Delhi',
        number: '011-23412994',
        description: 'Delhi Police Cyber Crime Cell',
        type: 'Police'
    },

    // Mental Health and Counseling
    {
        name: 'Mental Health Helpline',
        number: '1800-599-0019',
        description: '24/7 Mental Health and Counseling Support',
        type: 'Helpline'
    },
    {
        name: 'Samaritans Mumbai',
        number: '922-444-4444',
        description: 'Emotional support and crisis helpline',
        type: 'Helpline'
    },

    // Senior Citizen Services
    {
        name: 'Senior Citizen Helpline',
        number: '14567',
        description: 'Elderly care and emergency assistance',
        type: 'Helpline'
    },
    {
        name: 'HelpAge India',
        number: '1800-180-1253',
        description: 'Senior citizen support and emergency help',
        type: 'Helpline'
    },

    // Poison Control
    {
        name: 'Poison Control Center',
        number: '1800-116-117',
        description: '24/7 Poison Emergency and Information',
        type: 'Helpline'
    },

    // Blood Bank Services
    {
        name: 'Blood Bank Helpline',
        number: '1910',
        description: 'National Blood Bank Services',
        type: 'Helpline'
    },
    {
        name: 'Red Cross Blood Bank',
        number: '011-23364133',
        description: 'Indian Red Cross Society Blood Bank Delhi',
        type: 'Helpline'
    },

    // Railway Emergency
    {
        name: 'Railway Emergency',
        number: '182',
        description: 'Indian Railway Emergency Services',
        type: 'Helpline'
    },
    {
        name: 'Metro Emergency',
        number: '155370',
        description: 'Delhi Metro Emergency Services',
        type: 'Helpline'
    },

    // Airport Emergency
    {
        name: 'Airport Emergency',
        number: '011-25663100',
        description: 'IGI Airport Emergency Services',
        type: 'Helpline'
    },

    // Legal Aid
    {
        name: 'Legal Aid Helpline',
        number: '15100',
        description: 'Free legal aid and consultation',
        type: 'Helpline'
    },

    // Consumer Complaints
    {
        name: 'Consumer Helpline',
        number: '1915',
        description: 'Consumer complaints and grievances',
        type: 'Helpline'
    },

    // Animal Rescue
    {
        name: 'Animal Rescue Helpline',
        number: '1962',
        description: 'Wildlife and animal rescue services',
        type: 'Helpline'
    }
];

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const createEmergencyContacts = async () => {
    try {
        // Find an admin user to assign as addedBy
        let adminUser = await User.findOne({ role: 'Admin' });
        
        if (!adminUser) {
            console.log('No admin user found. Creating a default admin user...');
            adminUser = await User.create({
                name: 'System Admin',
                email: 'admin@quickfix.com',
                password: 'admin123',
                role: 'Admin',
                phone: '9999999999'
            });
            console.log('Default admin user created');
        }

        console.log('Creating emergency contacts...');
        
        // Clear existing contacts to avoid duplicates
        await EmergencyContact.deleteMany({});
        console.log('Cleared existing emergency contacts');

        // Add new contacts
        const contactsToInsert = emergencyContacts.map(contact => ({
            ...contact,
            addedBy: adminUser._id
        }));

        const insertedContacts = await EmergencyContact.insertMany(contactsToInsert);
        
        console.log(`✅ Successfully created ${insertedContacts.length} emergency contacts!`);
        
        // Display summary by type
        const summary = {};
        insertedContacts.forEach(contact => {
            summary[contact.type] = (summary[contact.type] || 0) + 1;
        });
        
        console.log('\n📊 Contact Summary by Type:');
        Object.entries(summary).forEach(([type, count]) => {
            console.log(`   ${type}: ${count} contacts`);
        });

        console.log('\n🚀 Emergency contacts database populated successfully!');
        
    } catch (error) {
        console.error('Error creating emergency contacts:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
    }
};

// Run the script
const run = async () => {
    await connectDB();
    await createEmergencyContacts();
    process.exit(0);
};

run();

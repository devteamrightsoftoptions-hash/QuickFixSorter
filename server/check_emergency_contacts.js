const mongoose = require('mongoose');
const EmergencyContact = require('./models/EmergencyContact');
require('dotenv').config();

const checkEmergencyContacts = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);

        const contacts = await EmergencyContact.find({}).sort({ type: 1, name: 1 });
        
        console.log(`\n📞 Total Emergency Contacts: ${contacts.length}\n`);
        
        // Group by type
        const groupedContacts = {};
        contacts.forEach(contact => {
            if (!groupedContacts[contact.type]) {
                groupedContacts[contact.type] = [];
            }
            groupedContacts[contact.type].push(contact);
        });

        // Display by type
        Object.entries(groupedContacts).forEach(([type, typeContacts]) => {
            console.log(`\n🏥 ${type} (${typeContacts.length} contacts):`);
            typeContacts.forEach((contact, index) => {
                console.log(`   ${index + 1}. ${contact.name}`);
                console.log(`      📞 ${contact.number}`);
                if (contact.description) {
                    console.log(`      📝 ${contact.description}`);
                }
                console.log('');
            });
        });

        console.log('✅ Emergency contacts verification completed!');
        
    } catch (error) {
        console.error('Error checking emergency contacts:', error);
    } finally {
        await mongoose.connection.close();
    }
};

checkEmergencyContacts();

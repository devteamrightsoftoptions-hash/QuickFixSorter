const mongoose = require('mongoose');
const SOS = require('./models/SOS');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/quickfix').then(async () => {
    console.log('Connected to MongoDB');
    
    try {
        console.log('\n=== FETCHING ALL WOMEN SAFETY SOS DATA ===\n');

        // 1. Get all SOS alerts with populated citizen data
        const allSOS = await SOS.find()
            .populate('citizen', 'name email phone gender city')
            .populate('assignedRescueTeam', 'name email phone city isAvailable')
            .sort({ createdAt: -1 });

        console.log(`Total SOS alerts in database: ${allSOS.length}\n`);

        // 2. Filter for women-related SOS
        const womenSOS = allSOS.filter(sos => {
            const isWomenEmergency = 
                sos.emergencyType === 'Women Safety' ||
                sos.emergencyType === 'Harassment' ||
                sos.emergencyType === 'Domestic Violence' ||
                sos.emergencyType === 'Crime' && (
                    sos.description?.toLowerCase().includes('women') ||
                    sos.description?.toLowerCase().includes('female') ||
                    sos.description?.toLowerCase().includes('girl') ||
                    sos.description?.toLowerCase().includes('harass') ||
                    sos.description?.toLowerCase().includes('assault')
                ) ||
                sos.citizen?.gender === 'Female';
            
            return isWomenEmergency;
        });

        console.log(`Women-related SOS alerts found: ${womenSOS.length}\n`);

        // 3. Display detailed information for each women's SOS
        if (womenSOS.length === 0) {
            console.log('❌ No women-related SOS alerts found in the database.');
            console.log('\n💡 To create sample data, run: node create_women_data.js');
        } else {
            console.log('📋 WOMEN SAFETY SOS ALERTS:\n');
            
            womenSOS.forEach((sos, index) => {
                console.log(`${index + 1}. SOS ID: ${sos._id}`);
                console.log(`   🚨 Emergency Type: ${sos.emergencyType}`);
                console.log(`   📝 Description: ${sos.description}`);
                console.log(`   ⚡ Priority: ${sos.priority}`);
                console.log(`   📊 Status: ${sos.status}`);
                console.log(`   📍 Location: ${sos.location?.address || 'No address'}`);
                console.log(`   🕐 Created: ${sos.createdAt.toLocaleString()}`);
                
                if (sos.citizen) {
                    console.log(`   👤 Citizen: ${sos.citizen.name} (${sos.citizen.gender})`);
                    console.log(`   📞 Phone: ${sos.citizen.phone}`);
                    console.log(`   📧 Email: ${sos.citizen.email}`);
                    console.log(`   🏙 City: ${sos.citizen.city}`);
                }
                
                if (sos.assignedRescueTeam) {
                    console.log(`   👮 Assigned Responder: ${sos.assignedRescueTeam.name}`);
                    console.log(`   📞 Responder Phone: ${sos.assignedRescueTeam.phone}`);
                    console.log(`   🏙 Responder City: ${sos.assignedRescueTeam.city}`);
                    console.log(`   ✅ Available: ${sos.assignedRescueTeam.isAvailable ? 'Yes' : 'No'}`);
                }
                
                if (sos.resolvedAt) {
                    console.log(`   ✅ Resolved: ${sos.resolvedAt.toLocaleString()}`);
                }
                
                if (sos.notes && sos.notes.length > 0) {
                    console.log(`   📝 Notes: ${sos.notes[sos.notes.length - 1].note}`);
                }
                
                console.log('   ' + '='.repeat(60));
            });
        }

        // 4. Get statistics
        console.log('\n📊 WOMEN SAFETY SOS STATISTICS:\n');
        
        const stats = {
            total: womenSOS.length,
            active: womenSOS.filter(sos => sos.status === 'Active').length,
            assigned: womenSOS.filter(sos => sos.status === 'Assigned').length,
            responding: womenSOS.filter(sos => sos.status === 'Responding').length,
            resolved: womenSOS.filter(sos => sos.status === 'Resolved').length,
            falseAlarm: womenSOS.filter(sos => sos.status === 'False Alarm').length,
            critical: womenSOS.filter(sos => sos.priority === 'Critical').length,
            high: womenSOS.filter(sos => sos.priority === 'High').length,
            medium: womenSOS.filter(sos => sos.priority === 'Medium').length,
            low: womenSOS.filter(sos => sos.priority === 'Low').length
        };

        console.log(`📈 Total Women SOS: ${stats.total}`);
        console.log(`🔴 Active: ${stats.active}`);
        console.log(`🔵 Assigned: ${stats.assigned}`);
        console.log(`🟡 Responding: ${stats.responding}`);
        console.log(`🟢 Resolved: ${stats.resolved}`);
        console.log(`⚪ False Alarm: ${stats.falseAlarm}`);
        console.log('\n🎯 Priority Breakdown:');
        console.log(`🔴 Critical: ${stats.critical}`);
        console.log(`🟠 High: ${stats.high}`);
        console.log(`🟡 Medium: ${stats.medium}`);
        console.log(`🟢 Low: ${stats.low}`);

        // 5. Emergency Type Breakdown
        console.log('\n🚨 EMERGENCY TYPE BREAKDOWN:\n');
        
        const emergencyTypes = {};
        womenSOS.forEach(sos => {
            emergencyTypes[sos.emergencyType] = (emergencyTypes[sos.emergencyType] || 0) + 1;
        });

        Object.entries(emergencyTypes).forEach(([type, count]) => {
            console.log(`${type}: ${count}`);
        });

        // 6. Get female rescue team members
        console.log('\n👮‍♀️ FEMALE RESCUE TEAM MEMBERS:\n');
        
        const femaleRescueTeam = await User.find({ 
            role: 'RescueTeam', 
            gender: 'Female' 
        }).select('name email phone city isAvailable');

        if (femaleRescueTeam.length === 0) {
            console.log('❌ No female rescue team members found.');
        } else {
            femaleRescueTeam.forEach((member, index) => {
                console.log(`${index + 1}. ${member.name}`);
                console.log(`   📧 Email: ${member.email}`);
                console.log(`   📞 Phone: ${member.phone}`);
                console.log(`   🏙 City: ${member.city}`);
                console.log(`   ✅ Available: ${member.isAvailable ? 'Yes' : 'No'}`);
                console.log('');
            });
        }

        // 7. Export data to JSON for frontend
        console.log('\n💾 DATA FOR FRONTEND:\n');
        console.log('Women SOS Data:', JSON.stringify(womenSOS, null, 2));
        console.log('\nFemale Staff Data:', JSON.stringify(femaleRescueTeam, null, 2));

    } catch (error) {
        console.error('Error fetching women SOS data:', error);
    } finally {
        mongoose.connection.close();
        console.log('\n✅ MongoDB connection closed');
    }
}).catch(error => {
    console.error('MongoDB connection error:', error);
    console.log('Please make sure MongoDB is running on localhost:27017');
});

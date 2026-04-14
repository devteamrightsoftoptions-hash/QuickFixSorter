// TEST WOMEN SOS API ENDPOINT
// =========================

const axios = require('axios');

// Test the API endpoint directly
const testWomenSOSEndpoint = async () => {
    try {
        console.log('🔍 Testing Women SOS API Endpoint...\n');

        // 1. Test without authentication (should fail)
        console.log('1. Testing without authentication:');
        try {
            const response = await axios.get('http://localhost:5000/api/sos');
            console.log('❌ Unexpected success:', response.status);
        } catch (error) {
            console.log('✅ Expected failure:', error.response?.status || error.message);
        }

        // 2. Test with admin authentication (if token available)
        console.log('\n2. Testing with admin authentication:');
        
        // You need to replace this with a real admin token
        const adminToken = 'YOUR_ADMIN_TOKEN_HERE';
        
        if (adminToken !== 'YOUR_ADMIN_TOKEN_HERE') {
            try {
                const response = await axios.get('http://localhost:5000/api/sos', {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                
                console.log('✅ API Success:', response.status);
                console.log('📊 Total SOS alerts:', response.data.length);
                
                // Filter for women-related emergencies
                const womenSOS = response.data.filter(sos => {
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
                
                console.log('👩 Women-related SOS alerts:', womenSOS.length);
                
                if (womenSOS.length > 0) {
                    console.log('\n📋 Women SOS Alerts:');
                    womenSOS.forEach((sos, index) => {
                        console.log(`${index + 1}. ${sos.emergencyType} - ${sos.status}`);
                        console.log(`   Citizen: ${sos.citizen?.name || 'Unknown'} (${sos.citizen?.gender || 'Unknown'})`);
                        console.log(`   Description: ${sos.description}`);
                        console.log(`   Priority: ${sos.priority}`);
                        console.log('');
                    });
                }
                
            } catch (error) {
                console.log('❌ API Error:', error.response?.status || error.message);
                if (error.response?.data) {
                    console.log('Error details:', error.response.data);
                }
            }
        } else {
            console.log('⚠️  Please provide a real admin token to test authentication');
        }

        // 3. Test rescue team endpoint
        console.log('\n3. Testing rescue team endpoint:');
        
        if (adminToken !== 'YOUR_ADMIN_TOKEN_HERE') {
            try {
                const staffResponse = await axios.get('http://localhost:5000/api/admin/users/role/RescueTeam', {
                    headers: { Authorization: `Bearer ${adminToken}` }
                });
                
                console.log('✅ Staff API Success:', staffResponse.status);
                console.log('👮 Total rescue team members:', staffResponse.data.length);
                
                // Filter for female staff
                const femaleStaff = staffResponse.data.filter(staff => staff.gender === 'Female');
                console.log('👩‍♀️ Female rescue team members:', femaleStaff.length);
                
                if (femaleStaff.length > 0) {
                    console.log('\n👩‍♀️ Female Rescue Team:');
                    femaleStaff.forEach((staff, index) => {
                        console.log(`${index + 1}. ${staff.name} - ${staff.city} (${staff.isAvailable ? 'Available' : 'Unavailable'})`);
                    });
                }
                
            } catch (error) {
                console.log('❌ Staff API Error:', error.response?.status || error.message);
                if (error.response?.data) {
                    console.log('Error details:', error.response.data);
                }
            }
        }

    } catch (error) {
        console.error('Test failed:', error.message);
    }
};

// Instructions for getting admin token
console.log('🔑 HOW TO GET ADMIN TOKEN:\n');
console.log('1. Login as admin in your application');
console.log('2. Open browser developer tools (F12)');
console.log('3. Go to Application/Storage tab');
console.log('4. Find localStorage -> userInfo');
console.log('5. Copy the token value');
console.log('6. Replace YOUR_ADMIN_TOKEN_HERE in this script\n');

console.log('🚀 ALTERNATIVE: Use the frontend dashboard directly:');
console.log('1. Start your backend server: npm start');
console.log('2. Start your frontend: npm run dev');
console.log('3. Login as admin');
console.log('4. Navigate to /admin/women-sos');
console.log('5. Check browser console for debugging\n');

// Run the test
testWomenSOSEndpoint();

module.exports = { testWomenSOSEndpoint };

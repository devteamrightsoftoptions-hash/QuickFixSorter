const axios = require('axios');

async function testAssignment() {
    const baseURL = 'http://localhost:5000/api/sos';

    try {
        console.log('--- Testing Nearest Assignment (Delhi) ---');
        const res1 = await axios.post(baseURL, {
            emergencyType: "Medical",
            description: "TEST_VERIFY: Delhi Proximity",
            latitude: 28.6139,
            longitude: 77.2090,
            address: "Delhi Test Location"
        });

        console.log('Response Status:', res1.status);
        if (res1.data.assignedRescueTeam) {
            console.log('PASS: Assigned Team:', res1.data.assignedRescueTeam.name);
        } else {
            console.log('FAIL: No team assigned.');
        }

        console.log('\n--- Testing Fallback Logic (Remote) ---');
        const res2 = await axios.post(baseURL, {
            emergencyType: "Fire",
            description: "TEST_VERIFY: Remote Location",
            latitude: 10.0000,
            longitude: 10.0000,
            address: "Remote Location"
        });

        console.log('Response Status:', res2.status);
        if (res2.data.fallbackMessage) {
            console.log('PASS: Fallback Message:', res2.data.fallbackMessage);
        } else {
            console.log('FAIL: No fallback message returned.');
        }

    } catch (err) {
        console.error('Test Error:', err.response ? err.response.data : err.message);
    }
}

testAssignment();

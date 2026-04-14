// Test the /api/complaints/stats endpoint
const axios = require('axios');

const testOfficerStats = async () => {
    try {
        // First, login as the officer
        console.log('1. Logging in as officer...');
        const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'lakshminairkalleri@gmail.com',
            password: 'password123' // Adjust if different
        });

        const token = loginResponse.data.token;
        console.log('✓ Login successful, token received');

        // Now test the stats endpoint
        console.log('\n2. Fetching officer stats...');
        const statsResponse = await axios.get('http://localhost:5000/api/complaints/stats', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log('\n✓ Stats endpoint successful!');
        console.log('\nResponse:');
        console.log(JSON.stringify(statsResponse.data, null, 2));

    } catch (error) {
        console.error('\n✗ Error:', error.response?.data || error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
};

testOfficerStats();

const axios = require('axios');

const testDepartmentsAPI = async () => {
    try {
        // Test without authentication first
        console.log('Testing departments API without auth...');
        try {
            const response = await axios.get('http://localhost:5000/api/complaints/departments');
            console.log('Response:', response.data);
        } catch (error) {
            console.log('Expected auth error:', error.response?.data?.message);
        }

        // Test with a fake token
        console.log('\nTesting departments API with fake token...');
        try {
            const response = await axios.get('http://localhost:5000/api/complaints/departments', {
                headers: { Authorization: 'Bearer fake_token' }
            });
            console.log('Response:', response.data);
        } catch (error) {
            console.log('Expected auth error:', error.response?.data?.message);
        }

        // Test the admin endpoint
        console.log('\nTesting admin departments endpoint...');
        try {
            const response = await axios.get('http://localhost:5000/api/admin/departments');
            console.log('Response:', response.data);
        } catch (error) {
            console.log('Expected auth error:', error.response?.data?.message);
        }

    } catch (error) {
        console.error('Test error:', error.message);
    }
};

testDepartmentsAPI();

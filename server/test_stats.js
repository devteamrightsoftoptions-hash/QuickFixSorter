const axios = require('axios');

const testSOSStats = async () => {
    try {
        // Test without authentication first
        const response = await axios.get('http://localhost:5000/api/sos/stats');
        console.log('SOS Stats Response:', response.data);
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
};

testSOSStats();

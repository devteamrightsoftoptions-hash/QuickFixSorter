const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/auth';

async function testEndpoints() {
    try {
        console.log('Testing citizen registration...');
        
        
        const registerResponse = await axios.post(`${API_BASE}/register`, {
            name: 'John Citizen',
            email: 'citizen@test.com',
            password: 'citizen123',
            phone: '9876543210'
        });
        
        console.log('✅ Citizen Registration Success:', registerResponse.data);
    
        console.log('\nTesting citizen login...');
        const loginResponse = await axios.post(`${API_BASE}/login`, {
            email: 'citizen@test.com',
            password: 'citizen123'
        });
        
        console.log('✅ Citizen Login Success:', loginResponse.data);
        
        
        console.log('\nTesting admin creation...');
        const adminResponse = await axios.post(`${API_BASE}/create/admin`, {
            name: 'Admin User',
            email: 'admin@test.com',
            password: 'admin123',
            phone: '1234567890'
        });
        
        console.log('✅ Admin Creation Success:', adminResponse.data);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

testEndpoints();

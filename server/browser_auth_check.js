// BROWSER AUTHENTICATION CHECK
// ============================
// Copy and paste this into your browser console (F12)

console.log('🔍 DETAILED AUTHENTICATION CHECK');
console.log('================================\n');

// Check all localStorage data
console.log('📦 LOCALSTORAGE CONTENTS:');
console.log('========================');
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  const value = localStorage.getItem(key);
  console.log(`${key}:`, value);
}

console.log('\n🎯 SPECIFIC CHECKS:');
console.log('==================');

// Check token
const token = localStorage.getItem('token');
console.log('Token:', token);
console.log('Token exists:', !!token);
console.log('Token length:', token ? token.length : 0);

// Check user
const userStr = localStorage.getItem('user');
console.log('User string:', userStr);
console.log('User exists:', !!userStr);

if (userStr) {
  try {
    const user = JSON.parse(userStr);
    console.log('✅ Parsed user:', user);
    console.log('User ID:', user.id);
    console.log('User _id:', user._id);
    console.log('User name:', user.name);
    console.log('User email:', user.email);
    console.log('User role:', user.role);
  } catch (e) {
    console.error('❌ Error parsing user:', e);
  }
}

console.log('\n🔧 POSSIBLE ISSUES:');
console.log('===================');

if (!token) {
  console.log('❌ No token found - you may need to login again');
}

if (!userStr) {
  console.log('❌ No user data found - you may need to login again');
}

if (token && userStr) {
  try {
    const user = JSON.parse(userStr);
    if (!user.id && !user._id) {
      console.log('❌ User data exists but no ID found');
    } else {
      console.log('✅ Authentication data looks correct');
    }
  } catch (e) {
    console.log('❌ User data is corrupted');
  }
}

console.log('\n🚀 QUICK FIXES:');
console.log('================');

console.log('1. If no token or user data:');
console.log('   - Logout from the application');
console.log('   - Login again with your credentials');
console.log('   - Refresh the page and try SOS again');

console.log('\n2. If data exists but still error:');
console.log('   - Clear browser cache');
console.log('   - Logout and login again');
console.log('   - Check if backend server is running');

console.log('\n3. Manual token test:');
console.log('   - Open Network tab in dev tools');
console.log('   - Try to login and check if token is returned');
console.log('   - Verify token is being saved to localStorage');

console.log('\n✅ CHECK COMPLETE');
console.log('==================\n');

// Function to manually set token (for testing only)
window.testAuth = function(testToken, testUser) {
  localStorage.setItem('token', testToken);
  localStorage.setItem('user', JSON.stringify(testUser));
  console.log('✅ Test authentication data set');
};

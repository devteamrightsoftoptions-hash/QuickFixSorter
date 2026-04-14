// AUTHENTICATION DEBUG TOOL
// =========================

console.log('🔍 AUTHENTICATION DEBUG');
console.log('========================\n');

// Check localStorage contents
console.log('📦 LOCALSTORAGE CONTENTS:');
console.log('========================');

const user = localStorage.getItem('user');
const token = localStorage.getItem('token');

console.log('User Data:', user);
console.log('Token Data:', token);

if (user) {
  try {
    const parsedUser = JSON.parse(user);
    console.log('✅ Parsed User:', parsedUser);
    console.log('User ID:', parsedUser.id || parsedUser._id);
    console.log('User Name:', parsedUser.name);
    console.log('User Role:', parsedUser.role);
    console.log('User Email:', parsedUser.email);
  } catch (error) {
    console.error('❌ Error parsing user data:', error);
  }
} else {
  console.log('❌ No user data found in localStorage');
}

if (token) {
  console.log('✅ Token found:', token.substring(0, 20) + '...');
  console.log('Token length:', token.length);
} else {
  console.log('❌ No token found in localStorage');
}

console.log('\n🔧 TROUBLESHOOTING STEPS:');
console.log('========================');

console.log('1. Check if you are logged into the application');
console.log('2. Verify localStorage has user and token data');
console.log('3. Check if token is expired');
console.log('4. Try logging out and logging back in');
console.log('5. Check browser console for any errors');

console.log('\n🧪 MANUAL TESTS:');
console.log('================');

// Test if we can parse user data
try {
  const testUser = JSON.parse(localStorage.getItem('user') || '{}');
  console.log('✅ User parsing test passed');
  console.log('Test User ID:', testUser.id || testUser._id);
} catch (error) {
  console.error('❌ User parsing test failed:', error);
}

// Test token presence
const testToken = localStorage.getItem('token');
if (testToken) {
  console.log('✅ Token test passed');
} else {
  console.error('❌ Token test failed - no token found');
}

console.log('\n🔧 QUICK FIXES:');
console.log('================');

console.log('If you are logged in but still getting errors:');
console.log('1. Open browser dev tools (F12)');
console.log('2. Go to Application tab');
console.log('3. Click Local Storage');
console.log('4. Check if "user" and "token" exist');
console.log('5. If missing, login again');
console.log('6. If present but still error, clear cache and login again');

console.log('\n📱 BROWSER INSTRUCTIONS:');
console.log('========================');

console.log('Chrome/Edge:');
console.log('1. Press F12');
console.log('2. Go to Application tab');
console.log('3. Local Storage → http://localhost:3000');
console.log('4. Check for "user" and "token" keys');

console.log('Firefox:');
console.log('1. Press F12');
console.log('2. Go to Storage tab');
console.log('3. Local Storage → http://localhost:3000');
console.log('4. Check for "user" and "token" keys');

console.log('\n✅ AUTHENTICATION CHECK COMPLETE');
console.log('==================================\n');

module.exports = {
    debugAuth: () => console.log('Authentication debug completed')
};

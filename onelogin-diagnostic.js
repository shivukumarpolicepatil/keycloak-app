// OneLogin Configuration Diagnostic Script
// Run this in your browser console to check configuration

console.log('=== OneLogin Access Denied Diagnostic ===');

// Check current URL and authentication state
console.log('🔍 Current Environment:');
console.log('- Current URL:', window.location.href);
console.log('- Origin:', window.location.origin);
console.log('- Hostname:', window.location.hostname);

// Check if we're in an error state
if (window.location.href.includes('error')) {
  console.log('❌ Error detected in URL');
  const urlParams = new URLSearchParams(window.location.search);
  console.log('- Error params:', Object.fromEntries(urlParams));
}

// Check Keycloak configuration
if (typeof window.keycloak !== 'undefined') {
  console.log('\n✅ Keycloak Configuration:');
  console.log('- Keycloak URL:', window.keycloak.authServerUrl);
  console.log('- Realm:', window.keycloak.realm);
  console.log('- Client ID:', window.keycloak.clientId);
  console.log('- Authenticated:', window.keycloak.authenticated);
  
  // Check if there's error info in Keycloak
  if (window.keycloak.loginError) {
    console.log('❌ Keycloak Login Error:', window.keycloak.loginError);
  }
} else {
  console.log('❌ Keycloak not found');
}

// Check for OneLogin specific errors
console.log('\n🔍 OneLogin Error Analysis:');

// Common OneLogin error patterns
const currentUrl = window.location.href;
const errorPatterns = [
  { pattern: 'access_denied', message: 'User not assigned to OneLogin application' },
  { pattern: 'invalid_request', message: 'SAML request configuration issue' },
  { pattern: 'unauthorized', message: 'Authentication policy blocked user' },
  { pattern: 'forbidden', message: 'User lacks required permissions' }
];

let errorFound = false;
errorPatterns.forEach(error => {
  if (currentUrl.toLowerCase().includes(error.pattern)) {
    console.log(`❌ ${error.pattern.toUpperCase()}: ${error.message}`);
    errorFound = true;
  }
});

if (!errorFound) {
  console.log('ℹ️ No specific error pattern detected in URL');
}

// Check expected OneLogin configuration
console.log('\n📋 Expected OneLogin Configuration:');
const expectedConfig = {
  'Audience (EntityID)': 'https://idp.kornferrytalent-dev.com/realms/KFDigitalTest',
  'ACS (Consumer) URL': 'https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint',
  'Single Logout URL': 'https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint/logout',
  'Valid Redirect URIs': [
    'http://localhost:3000/*',
    window.location.origin + '/*'
  ]
};

Object.entries(expectedConfig).forEach(([key, value]) => {
  console.log(`- ${key}:`, value);
});

// Check for common issues
console.log('\n🔧 Common Issues Checklist:');

const checklist = [
  {
    item: 'User assigned to OneLogin application',
    check: 'Go to OneLogin Admin → Applications → [Your App] → Users tab',
    priority: 'HIGH'
  },
  {
    item: 'Application policy allows user access',
    check: 'Go to OneLogin Admin → Applications → [Your App] → Access tab',
    priority: 'HIGH'
  },
  {
    item: 'Keycloak Identity Provider alias matches idpHint',
    check: 'Verify Keycloak IdP alias = "OneLogin" (case-sensitive)',
    priority: 'MEDIUM'
  },
  {
    item: 'OneLogin SAML endpoints configured correctly',
    check: 'Verify ACS URL and Entity ID in OneLogin app config',
    priority: 'MEDIUM'
  },
  {
    item: 'User exists in OneLogin directory',
    check: 'Search for user in OneLogin Admin → Users',
    priority: 'HIGH'
  },
  {
    item: 'MS Entra ID synchronization working',
    check: 'Check OneLogin Directory → Active Directory sync status',
    priority: 'MEDIUM'
  }
];

checklist.forEach((item, index) => {
  console.log(`${index + 1}. [${item.priority}] ${item.item}`);
  console.log(`   → ${item.check}`);
});

// Provide direct action items
console.log('\n🎯 Immediate Action Items:');
console.log('1. FIRST: Check if user is assigned to OneLogin application');
console.log('   - OneLogin Admin → Applications → [Keycloak App] → Users → Add Users');
console.log('');
console.log('2. Verify OneLogin application policy:');
console.log('   - OneLogin Admin → Applications → [Keycloak App] → Access');
console.log('   - Set policy to "Allow all users" or assign specific roles');
console.log('');
console.log('3. Check Keycloak Identity Provider configuration:');
console.log('   - Keycloak Admin → Identity Providers → OneLogin');
console.log('   - Verify alias matches idpHint: "OneLogin"');

// Helper functions
console.log('\n🛠️ Helper Functions:');
console.log('- diagnoseOneLogin() - Run this diagnostic again');
console.log('- testDirectOneLogin() - Test OneLogin app directly');
console.log('- checkKeycloakConfig() - Display Keycloak configuration');

// Define helper functions
window.diagnoseOneLogin = function() {
  console.clear();
  // Re-run this script
  eval(document.querySelector('script[src*="onelogin-diagnostic"]')?.textContent || 'console.log("Diagnostic script not found")');
};

window.testDirectOneLogin = function() {
  console.log('🧪 Testing direct OneLogin access...');
  console.log('1. Open OneLogin user portal: https://[your-domain].onelogin.com/');
  console.log('2. Look for your Keycloak application in the app list');
  console.log('3. Try to launch it directly');
  console.log('4. Note any error messages');
};

window.checkKeycloakConfig = function() {
  if (window.keycloak) {
    console.log('📋 Keycloak Configuration:');
    console.log('URL:', window.keycloak.authServerUrl);
    console.log('Realm:', window.keycloak.realm);
    console.log('Client ID:', window.keycloak.clientId);
    console.log('Authenticated:', window.keycloak.authenticated);
    
    const expectedIdPEndpoint = window.keycloak.authServerUrl + 'realms/' + window.keycloak.realm + '/broker/OneLogin/endpoint';
    console.log('Expected ACS URL:', expectedIdPEndpoint);
  } else {
    console.log('❌ Keycloak not initialized');
  }
};

// Check if we're coming from an authentication error
if (document.referrer.includes('onelogin.com')) {
  console.log('\n⚠️  Detected redirect from OneLogin');
  console.log('This suggests authentication reached OneLogin but failed');
  console.log('Most likely cause: User not assigned to OneLogin application');
}

console.log('\n=== End OneLogin Diagnostic ===');
console.log('💡 TIP: The most common fix is assigning the user to the OneLogin application'); 
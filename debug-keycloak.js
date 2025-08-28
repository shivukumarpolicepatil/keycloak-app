// Debug script for Keycloak SAML Proxy Setup
// Run this in your browser console to diagnose authentication issues

console.log('=== Keycloak SAML Proxy Debug Information ===');

// Check if Keycloak is loaded
if (typeof window.keycloak !== 'undefined') {
  console.log('✅ Keycloak instance found');
  
  // Display current configuration
  console.log('📋 Current Keycloak Configuration:');
  console.log('- URL:', window.keycloak.authServerUrl);
  console.log('- Realm:', window.keycloak.realm);
  console.log('- Client ID:', window.keycloak.clientId);
  console.log('- Authenticated:', window.keycloak.authenticated);
  
  if (window.keycloak.authenticated) {
    console.log('✅ User is authenticated');
    
    // Display token information
    if (window.keycloak.tokenParsed) {
      console.log('🔑 Token Information:');
      console.log('- Username:', window.keycloak.tokenParsed.preferred_username);
      console.log('- Email:', window.keycloak.tokenParsed.email);
      console.log('- Name:', window.keycloak.tokenParsed.name);
      console.log('- Issued At:', new Date(window.keycloak.tokenParsed.iat * 1000));
      console.log('- Expires At:', new Date(window.keycloak.tokenParsed.exp * 1000));
      
      // Check if token is about to expire
      const now = Date.now() / 1000;
      const timeUntilExpiry = window.keycloak.tokenParsed.exp - now;
      console.log('- Time until expiry (seconds):', Math.floor(timeUntilExpiry));
      
      if (timeUntilExpiry < 300) {
        console.warn('⚠️ Token expires in less than 5 minutes!');
      }
    }
    
    // Display identity provider information
    if (window.keycloak.tokenParsed && window.keycloak.tokenParsed.identity_provider) {
      console.log('🏢 Identity Provider:', window.keycloak.tokenParsed.identity_provider);
    }
    
  } else {
    console.log('❌ User is not authenticated');
  }
  
} else {
  console.log('❌ Keycloak instance not found');
}

// Check environment variables
console.log('\n📋 Environment Configuration:');
console.log('- REACT_APP_KEYCLOAK_URL:', process.env.REACT_APP_KEYCLOAK_URL || 'Not set (using default)');
console.log('- REACT_APP_KEYCLOAK_REALM:', process.env.REACT_APP_KEYCLOAK_REALM || 'Not set (using default)');
console.log('- REACT_APP_KEYCLOAK_CLIENT_ID:', process.env.REACT_APP_KEYCLOAK_CLIENT_ID || 'Not set (using default)');

// Check for common issues
console.log('\n🔍 Common Issues Check:');

// Check if running on localhost
if (window.location.hostname === 'localhost') {
  console.log('✅ Running on localhost - development mode');
} else {
  console.log('🌐 Running on:', window.location.hostname);
}

// Check for HTTPS in production
if (window.location.protocol === 'https:') {
  console.log('✅ Using HTTPS');
} else if (window.location.hostname === 'localhost') {
  console.log('✅ HTTP on localhost is acceptable for development');
} else {
  console.warn('⚠️ Not using HTTPS in production environment');
}

// Check for CORS issues
console.log('\n🔗 CORS Configuration Check:');
console.log('Current origin:', window.location.origin);
console.log('Make sure this origin is configured in:');
console.log('1. Keycloak Client Web Origins');
console.log('2. Keycloak Client Valid Redirect URIs');
console.log('3. OneLogin Application configuration');

// Display useful URLs for configuration
console.log('\n🔧 Configuration URLs:');
const keycloakUrl = window.keycloak ? window.keycloak.authServerUrl : 'https://idp.kornferrytalent-dev.com/';
const realm = window.keycloak ? window.keycloak.realm : 'KFDigitalTest';

console.log('- Keycloak Admin Console:', keycloakUrl + 'admin/');
console.log('- Realm Settings:', keycloakUrl + 'admin/' + realm + '/console/');
console.log('- Identity Providers:', keycloakUrl + 'admin/' + realm + '/console/#/identity-providers');
console.log('- Clients:', keycloakUrl + 'admin/' + realm + '/console/#/clients');

// Function to test authentication
window.testKeycloakAuth = function() {
  console.log('🧪 Testing Keycloak Authentication...');
  
  if (window.keycloak && window.keycloak.authenticated) {
    console.log('✅ Already authenticated');
    return;
  }
  
  if (window.keycloak) {
    console.log('🔄 Initiating login with OneLogin IdP hint...');
    window.keycloak.login({
      idpHint: 'onelogin',
      prompt: 'login',
      redirectUri: window.location.href
    });
  } else {
    console.error('❌ Keycloak not initialized');
  }
};

// Function to refresh token
window.refreshKeycloakToken = function() {
  if (window.keycloak && window.keycloak.authenticated) {
    console.log('🔄 Refreshing token...');
    window.keycloak.updateToken(30).then(function(refreshed) {
      if (refreshed) {
        console.log('✅ Token refreshed successfully');
      } else {
        console.log('ℹ️ Token still valid');
      }
    }).catch(function() {
      console.error('❌ Failed to refresh token');
    });
  } else {
    console.log('❌ Not authenticated - cannot refresh token');
  }
};

// Function to logout
window.logoutKeycloak = function() {
  if (window.keycloak) {
    console.log('🔄 Logging out...');
    window.keycloak.logout();
  } else {
    console.error('❌ Keycloak not initialized');
  }
};

console.log('\n🔧 Available Debug Functions:');
console.log('- testKeycloakAuth() - Test authentication flow');
console.log('- refreshKeycloakToken() - Refresh current token');
console.log('- logoutKeycloak() - Logout current user');
console.log('\n📝 To use these functions, type them in the console (e.g., testKeycloakAuth())');

console.log('\n=== End Debug Information ==='); 
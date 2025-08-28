# Troubleshooting OneLogin "Access Denied" Error

## Problem
You're getting "Access Denied - You do not have access to this application. Please contact your administrator." when trying to authenticate through OneLogin.

## Root Causes & Solutions

### 1. User Not Assigned to OneLogin Application ⭐ (Most Common)

**Cause**: The user account exists in OneLogin but is not assigned to the Keycloak SAML application.

**Solution**:
1. Log into OneLogin Admin Console
2. Navigate to **Applications** → Find your Keycloak SAML application
3. Go to **Users** tab
4. Click **Add Users** or **Bulk Import Users**
5. Select the users who should have access
6. Click **Save**

**Alternative**: Auto-assign users by role:
1. In the application, go to **Access** tab
2. Set **Policy** to role-based assignment
3. Select appropriate roles (e.g., "Default", "Super User", etc.)

### 2. User Authentication Policy Issues

**Cause**: OneLogin has authentication policies that block the user.

**Solution**:
1. Go to **Security** → **Authentication Policies**
2. Find the policy applied to your application
3. Check if the user meets the policy requirements:
   - Device compliance
   - Location restrictions
   - Time-based access
   - Multi-factor authentication requirements

### 3. Incorrect OneLogin Application Configuration

**Cause**: The OneLogin application is not properly configured for SAML.

**Solution - Verify Application Settings**:
```yaml
# In OneLogin Application Configuration Tab
Application Type: SAML Custom Connector (Advanced)
Display Name: Keycloak SAML Proxy
Description: Keycloak SAML Identity Provider

# SAML Configuration
Audience: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest
Recipient: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint
ACS (Consumer) URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint
Single Logout URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint/logout
Login URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/protocol/saml

# Important Settings
SAML nameID format: Email
SAML nameID: Email
SAML signature algorithm: SHA-256
```

### 4. Keycloak Identity Provider Alias Mismatch

**Cause**: The `idpHint` in your application doesn't match the Keycloak Identity Provider alias.

**Current Setting**: `idpHint: "OneLogin"`

**Solution - Check Keycloak Configuration**:
1. Go to Keycloak Admin Console
2. Navigate to **Identity Providers**
3. Check the **Alias** field for your OneLogin provider
4. The alias should match your `idpHint` value

**Update App.js if needed**:
```javascript
// If Keycloak IdP alias is "onelogin" (lowercase)
idpHint: "onelogin"

// If Keycloak IdP alias is "OneLogin" (with capital L)
idpHint: "OneLogin"
```

### 5. OneLogin Directory Integration Issues

**Cause**: User exists in MS Entra ID but not properly synchronized to OneLogin.

**Solution**:
1. Go to **Directory** → **Active Directory**
2. Check if MS Entra ID connector is properly configured
3. Verify user synchronization settings
4. Force a directory sync if needed
5. Check user's OneLogin profile to ensure it's complete

### 6. Role-Based Access Control

**Cause**: User doesn't have the required roles in OneLogin.

**Solution**:
1. Go to **Users** → Select the user
2. Check **Roles** tab
3. Assign appropriate roles that have access to the application
4. Common roles needed:
   - Default Role
   - Application-specific roles
   - Any custom roles defined for your organization

## Debugging Steps

### Step 1: Verify User in OneLogin
```bash
# Check if user exists in OneLogin
1. Admin Console → Users → Search for user email
2. Verify user status is "Active"
3. Check "Apps" tab to see assigned applications
```

### Step 2: Test Application Access Directly
```bash
# Test OneLogin application directly
1. Go to OneLogin user portal
2. Look for your Keycloak application
3. Try to launch it directly
4. Note any error messages
```

### Step 3: Check OneLogin Logs
```bash
# View authentication logs
1. Admin Console → Activity → Events
2. Filter by user and application
3. Look for authentication attempts and errors
```

### Step 4: Verify SAML Configuration
```bash
# Test SAML metadata exchange
1. Check OneLogin SAML metadata URL
2. Verify Keycloak can access OneLogin metadata
3. Check certificate validity
```

## Quick Fixes

### Fix 1: Assign User to Application
```bash
# OneLogin Admin Console
Applications → [Your Keycloak App] → Users → Add Users → Select User → Save
```

### Fix 2: Update Application Policy
```bash
# OneLogin Admin Console
Applications → [Your Keycloak App] → Access → Policy → "Allow all users" or specific roles
```

### Fix 3: Check Identity Provider Alias
```javascript
// In src/App.js - Make sure this matches your Keycloak IdP alias
onClick={() => keycloak.login({ 
  idpHint: "OneLogin",  // Must match Keycloak Identity Provider alias
  prompt: 'login',
  redirectUri: window.location.href
})}
```

## Testing After Fixes

### 1. Test Authentication Flow
```bash
1. Clear browser cache and cookies
2. Go to your React app
3. Click "Login with OneLogin"
4. Should redirect through: App → Keycloak → OneLogin → MS Entra ID
5. After successful authentication, should return to your app
```

### 2. Verify Token Contents
```javascript
// Use browser console after successful login
console.log('User Info:', window.keycloak.tokenParsed);
console.log('Identity Provider:', window.keycloak.tokenParsed.identity_provider);
```

## Advanced Troubleshooting

### Check OneLogin Application Configuration
```yaml
# Verify these settings match your Keycloak setup
Audience (EntityID): https://idp.kornferrytalent-dev.com/realms/KFDigitalTest
ACS URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/OneLogin/endpoint
```

### Verify Keycloak Identity Provider Settings
```yaml
# In Keycloak Admin Console
Identity Provider Alias: OneLogin (must match idpHint)
Single Sign-On Service URL: [OneLogin SAML endpoint]
Display Name: OneLogin
```

### Check Network Connectivity
```bash
# Ensure all endpoints are accessible
1. Test OneLogin SAML endpoint
2. Test Keycloak broker endpoint
3. Check for firewall/proxy issues
```

## Prevention

### 1. Automated User Provisioning
- Set up automatic user provisioning from MS Entra ID to OneLogin
- Configure role-based application assignment

### 2. Testing Procedure
- Always test with a dedicated test user
- Verify full authentication flow before production deployment
- Document working configuration settings

### 3. Monitoring
- Set up OneLogin event monitoring
- Monitor Keycloak broker logs
- Alert on authentication failures

## Contact Points

If issues persist, check:
1. **OneLogin Support**: For application assignment and policy issues
2. **Azure AD Admin**: For user synchronization issues
3. **Keycloak Documentation**: For identity provider configuration
4. **Application Logs**: For detailed error messages

The most common fix is simply assigning the user to the OneLogin application in the OneLogin Admin Console. 
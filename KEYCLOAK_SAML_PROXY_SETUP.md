# Keycloak SAML Proxy Setup Guide

## Overview
This guide configures Keycloak as a SAML proxy where:
- **MS Entra ID** (Azure AD) is configured in OneLogin
- **OneLogin** acts as the primary identity provider
- **Keycloak** acts as a SAML proxy/broker
- **Your Application** uses Keycloak as its IDP

## Architecture Flow
```
MS Entra ID → OneLogin → Keycloak (SAML Proxy) → Your Application
```

## Prerequisites
- Keycloak Admin Console access
- OneLogin Admin access
- MS Entra ID Admin access
- Your application configured to use Keycloak (already done)

## Step 1: Configure MS Entra ID in OneLogin

### 1.1 Add MS Entra ID as Identity Provider in OneLogin
1. Log into OneLogin Admin Console
2. Navigate to **Authentication** → **Identity Providers**
3. Click **New Identity Provider**
4. Select **Microsoft Azure AD** or **SAML 2.0**
5. Configure the following:
   - **Name**: `MS-Entra-ID`
   - **Display Name**: `Microsoft Azure AD`
   - **SAML Endpoint**: `https://login.microsoftonline.com/{tenant-id}/saml2`
   - **X.509 Certificate**: (Download from Azure AD)

### 1.2 Configure MS Entra ID Application
1. In Azure AD, create a new **Enterprise Application**
2. Configure SAML Settings:
   - **Identifier (Entity ID)**: `https://your-onelogin-domain.onelogin.com/trust/saml2/http-post/sso/{app-id}`
   - **Reply URL**: `https://your-onelogin-domain.onelogin.com/trust/saml2/http-post/sso/{app-id}`
   - **Sign on URL**: `https://your-onelogin-domain.onelogin.com/trust/saml2/http-post/sso/{app-id}`

## Step 2: Configure OneLogin as SAML Identity Provider in Keycloak

### 2.1 Create SAML Identity Provider in Keycloak
1. Access Keycloak Admin Console
2. Navigate to your realm (`KFDigitalTest`)
3. Go to **Identity Providers** → **Add provider** → **SAML v2.0**
4. Configure the following:

```yaml
# Basic Settings
Alias: onelogin
Display Name: OneLogin
Service Provider Entity ID: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest
Single Sign-On Service URL: https://your-onelogin-domain.onelogin.com/trust/saml2/http-post/sso/{app-id}
Single Logout Service URL: https://your-onelogin-domain.onelogin.com/trust/saml2/http-redirect/slo/{app-id}
Backchannel Logout: ON
Name ID Policy Format: Persistent
Principal Type: Subject NameID
Principal Attribute: (leave empty)
Allow Create: ON
HTTP-POST Binding Response: ON
HTTP-POST Binding for AuthnRequest: ON
Want AuthnRequests Signed: ON
Want Assertions Signed: ON
Want Assertions Encrypted: OFF
Signature Algorithm: RSA_SHA256
SAML Signature Key Name: KEY_ID
Force Authentication: OFF
Validate Signature: ON
Use JWK URL: OFF
```

### 2.2 Configure Mappers
Create these attribute mappers in Keycloak:

```yaml
# Email Mapper
Name: email
Mapper Type: Attribute Importer
Attribute Name: email (or http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress)
User Attribute Name: email

# First Name Mapper
Name: firstName
Mapper Type: Attribute Importer
Attribute Name: given_name (or http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname)
User Attribute Name: firstName

# Last Name Mapper
Name: lastName
Mapper Type: Attribute Importer
Attribute Name: family_name (or http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname)
User Attribute Name: lastName

# Username Mapper
Name: username
Mapper Type: Username Template Importer
Template: ${ATTRIBUTE.email}
```

## Step 3: Configure OneLogin Application for Keycloak

### 3.1 Create SAML Application in OneLogin
1. In OneLogin Admin Console, go to **Applications** → **Add App**
2. Search for **SAML Custom Connector (Advanced)**
3. Configure the application:

```yaml
# Configuration Tab
Relaxed: Enable
Audience: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest
Recipient: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/onelogin/endpoint
ACS (Consumer) URL Validator: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/onelogin/endpoint
ACS (Consumer) URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/onelogin/endpoint
Single Logout URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/broker/onelogin/endpoint
Login URL: https://idp.kornferrytalent-dev.com/realms/KFDigitalTest/protocol/saml
```

### 3.2 Configure SAML Attributes
In OneLogin application **Parameters** tab:

```yaml
# Required Parameters
email: Email
given_name: First Name
family_name: Last Name
name: Name
```

## Step 4: Configure Your Application Client in Keycloak

### 4.1 Update Client Settings
1. In Keycloak Admin Console, go to **Clients** → `kfd-app`
2. Update the following settings:

```yaml
# Settings Tab
Client ID: kfd-app
Name: KF Digital App
Description: Korn Ferry Digital Application
Root URL: http://localhost:3000 (or your production URL)
Admin URL: http://localhost:3000 (or your production URL)
Valid Redirect URIs: 
  - http://localhost:3000/*
  - https://your-production-domain.com/*
Valid Post Logout Redirect URIs:
  - http://localhost:3000/*
  - https://your-production-domain.com/*
Web Origins:
  - http://localhost:3000
  - https://your-production-domain.com
```

### 4.2 Configure Client Scopes
Ensure these scopes are assigned:
- `openid`
- `profile`
- `email`
- `roles`

## Step 5: Configure Authentication Flow

### 5.1 Create Custom Authentication Flow
1. Go to **Authentication** → **Flows**
2. Create a new flow: `Browser with IdP`
3. Configure the flow:

```yaml
# Browser with IdP Flow
├── Cookie (Alternative)
├── Kerberos (Disabled)
├── Forms (Alternative)
│   ├── Username Password Form (Required)
│   └── Browser - Conditional OTP (Conditional)
└── Identity Provider Redirector (Alternative)
    └── Alias: onelogin
```

### 5.2 Set as Default Browser Flow
1. Go to **Authentication** → **Bindings**
2. Set **Browser Flow** to `Browser with IdP`

## Step 6: Configure Client Application Code

Your current application code is already well-configured. Here's the optimized version:

```javascript
// src/keycloak.js
import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "https://idp.kornferrytalent-dev.com/",
  realm: "KFDigitalTest",
  clientId: "kfd-app"
});

export default keycloak;
```

```javascript
// src/App.js - Login button configuration
<button 
  onClick={() => keycloak.login({ 
    idpHint: "onelogin",  // This directs to OneLogin
    prompt: 'login',
    redirectUri: window.location.href
  })}
  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
>
  Login with OneLogin
</button>
```

## Step 7: Testing the Setup

### 7.1 Test Authentication Flow
1. Start your React application: `npm start`
2. Navigate to `http://localhost:3000`
3. Click "Login with OneLogin"
4. You should be redirected through:
   - Keycloak → OneLogin → MS Entra ID → OneLogin → Keycloak → Your App

### 7.2 Verify User Attributes
Check that user attributes are properly mapped:
- Email
- First Name
- Last Name
- Any custom attributes from MS Entra ID

## Step 8: Security Considerations

### 8.1 SSL/TLS Configuration
- Ensure all endpoints use HTTPS in production
- Configure proper SSL certificates

### 8.2 Token Settings
Configure token lifetimes in Keycloak:
```yaml
# Realm Settings → Tokens
Access Token Lifespan: 5 minutes
Access Token Lifespan For Implicit Flow: 15 minutes
Client Login Timeout: 1 minute
Login Timeout: 30 minutes
```

### 8.3 CORS Configuration
Update CORS settings for your client:
```yaml
# Client Settings
Web Origins: +
  - http://localhost:3000
  - https://your-production-domain.com
```

## Step 9: Troubleshooting

### 9.1 Common Issues
1. **SAML Signature Validation Errors**
   - Verify certificates are correctly configured
   - Check signature algorithms match

2. **Attribute Mapping Issues**
   - Verify attribute names in OneLogin match Keycloak mappers
   - Check SAML assertion format

3. **Redirect URI Mismatches**
   - Ensure all redirect URIs are properly configured
   - Check for trailing slashes

### 9.2 Debug Logs
Enable debug logging in Keycloak:
```yaml
# Keycloak Server Configuration
Log Level: DEBUG
Categories:
  - org.keycloak.broker
  - org.keycloak.saml
```

## Step 10: Production Deployment

### 10.1 Environment Variables
Create environment-specific configurations:

```bash
# .env.production
REACT_APP_KEYCLOAK_URL=https://your-production-keycloak.com/
REACT_APP_KEYCLOAK_REALM=KFDigitalTest
REACT_APP_KEYCLOAK_CLIENT_ID=kfd-app
```

### 10.2 Update Keycloak Configuration
```javascript
// src/keycloak.js
const keycloak = new Keycloak({
  url: process.env.REACT_APP_KEYCLOAK_URL || "https://idp.kornferrytalent-dev.com/",
  realm: process.env.REACT_APP_KEYCLOAK_REALM || "KFDigitalTest",
  clientId: process.env.REACT_APP_KEYCLOAK_CLIENT_ID || "kfd-app"
});
```

## Additional Resources

- [Keycloak Identity Brokering Documentation](https://www.keycloak.org/docs/latest/server_admin/#_identity_broker)
- [OneLogin SAML Configuration Guide](https://developers.onelogin.com/saml)
- [MS Entra ID SAML Configuration](https://docs.microsoft.com/en-us/azure/active-directory/saas-apps/tutorial-list)

This setup provides a robust identity federation solution where users can authenticate through their MS Entra ID credentials via OneLogin, with Keycloak acting as a transparent proxy to your application. 
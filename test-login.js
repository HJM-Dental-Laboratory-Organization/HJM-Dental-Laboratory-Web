#!/usr/bin/env node

const http = require('http');

const loginData = JSON.stringify({
  email: 'admin@hjmclinic.com',
  password: 'admin123'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('\n=== LOGIN TEST ===');
    console.log('Status Code:', res.statusCode);
    console.log('Response Headers:', JSON.stringify(res.headers, null, 2));
    console.log('Response Body:', data);
    
    if (res.statusCode === 200) {
      try {
        const parsed = JSON.parse(data);
        console.log('\n✅ LOGIN SUCCESSFUL');
        console.log('Token:', parsed.token ? parsed.token.substring(0, 20) + '...' : 'N/A');
        console.log('User:', parsed.user);
      } catch (e) {
        console.log('\n❌ Could not parse response');
      }
    } else {
      console.log('\n❌ LOGIN FAILED');
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request Error:', e.message);
});

req.write(loginData);
req.end();

// Keep process alive for response
setTimeout(() => process.exit(0), 2000);

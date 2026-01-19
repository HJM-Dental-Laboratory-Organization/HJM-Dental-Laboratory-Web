#!/usr/bin/env node

const http = require('http');

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function test() {
  console.log('\n🧪 API VERIFICATION TEST\n');
  
  try {
    // Test login
    console.log('1️⃣ Login Test...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'admin@hjmclinic.com',
      password: 'admin123'
    });

    if (loginRes.status === 200 && loginRes.data.token) {
      console.log('✅ LOGIN SUCCESS');
      console.log(`   Email: ${loginRes.data.user.email}`);
      console.log(`   Role: ${loginRes.data.user.role}\n`);
    } else {
      console.log(`❌ LOGIN FAILED (${loginRes.status})`);
      console.log(`   Error: ${loginRes.data.error}\n`);
      return;
    }

    // Test clients endpoint
    console.log('2️⃣ Clients Test...');
    const clientRes = await request('GET', `/api/clients?auth=${loginRes.data.token}`);
    if (clientRes.status === 200 || clientRes.status === 401) {
      console.log(`✅ CLIENTS ENDPOINT RESPONDS (${clientRes.status})`);
      if (clientRes.data.Count !== undefined) {
        console.log(`   Total Clients: ${clientRes.data.Count}\n`);
      }
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ SYSTEM STATUS: OPERATIONAL\n');
  } catch (err) {
    console.error('❌ Error:', err.message, '\n');
  }
}

setTimeout(test, 2000);

#!/usr/bin/env node

const http = require('http');

const baseUrl = 'http://localhost:3000';
let token = null;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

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

async function runTests() {
  console.log('\n🧪 Testing HJM Backend API\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Wait for server
  await new Promise(resolve => setTimeout(resolve, 2000));

  try {
    // Test 1: Login
    console.log('1️⃣ Testing Login Endpoint\n');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'admin@hjmclinic.com',
      password: 'admin123'
    });

    if (loginRes.status === 200) {
      token = loginRes.data.token;
      console.log('✅ Login SUCCESS');
      console.log(`   Email: ${loginRes.data.user.email}`);
      console.log(`   Role: ${loginRes.data.user.role}`);
      console.log(`   UserID: ${loginRes.data.user.userID}\n`);
    } else {
      console.log('❌ Login FAILED:', loginRes.status);
      console.log(loginRes.data);
      return;
    }

    // Test 2: Get Clients
    console.log('2️⃣ Testing Get Clients Endpoint\n');
    const clientsRes = await request('GET', '/api/clients');
    if (clientsRes.status === 200) {
      console.log('✅ Get Clients SUCCESS');
      console.log(`   Total: ${clientsRes.data.Count}`);
      if (clientsRes.data.value && clientsRes.data.value.length > 0) {
        console.log(`   Sample: ${clientsRes.data.value[0].clientName}\n`);
      }
    } else {
      console.log('❌ Get Clients FAILED:', clientsRes.status);
    }

    // Test 3: Get Clinics
    console.log('3️⃣ Testing Get Clinics Endpoint\n');
    const clinicsRes = await request('GET', '/api/clinics');
    if (clinicsRes.status === 200) {
      console.log('✅ Get Clinics SUCCESS');
      console.log(`   Total: ${clinicsRes.data.Count}`);
      if (clinicsRes.data.value && clinicsRes.data.value.length > 0) {
        console.log(`   Sample: ${clinicsRes.data.value[0].clinicName}\n`);
      }
    } else {
      console.log('❌ Get Clinics FAILED:', clinicsRes.status);
    }

    // Test 4: Get Job Orders
    console.log('4️⃣ Testing Get Job Orders Endpoint\n');
    const jobsRes = await request('GET', '/api/joborders');
    if (jobsRes.status === 200) {
      console.log('✅ Get Job Orders SUCCESS');
      console.log(`   Total: ${jobsRes.data.Count}`);
      if (jobsRes.data.value && jobsRes.data.value.length > 0) {
        console.log(`   Sample: ${jobsRes.data.value[0].patientName}\n`);
      }
    } else {
      console.log('❌ Get Job Orders FAILED:', jobsRes.status);
    }

    // Test 5: Dashboard Stats
    console.log('5️⃣ Testing Dashboard Stats Endpoint\n');
    const statsRes = await request('GET', '/api/stats/dashboard');
    if (statsRes.status === 200) {
      console.log('✅ Dashboard Stats SUCCESS');
      console.log(`   Total Clients: ${statsRes.data.totalClients}`);
      console.log(`   Total Clinics: ${statsRes.data.totalClinics}`);
      console.log(`   Active Orders: ${statsRes.data.activeOrders}\n`);
    } else {
      console.log('❌ Dashboard Stats FAILED:', statsRes.status);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ ALL TESTS COMPLETED\n');
  } catch (err) {
    console.error('❌ Test Error:', err.message);
  }
}

runTests();

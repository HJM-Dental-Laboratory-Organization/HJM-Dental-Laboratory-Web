const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../app');

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'test-jwt-secret-key-for-testing-only', {
    expiresIn: '1h',
  });

describe('RBAC & Authorization Integration Guards', () => {
  const sysadminToken = signToken({
    userID: 900,
    email: 'sysadmin@test.local',
    role: 'sysadmin',
  });
  const adminToken = signToken({
    userID: 901,
    email: 'admin@test.local',
    role: 'admin',
  });
  const clientToken = signToken({
    userID: 902,
    email: 'client@test.local',
    role: 'client',
    clientID: 10,
  });

  it('blocks sysadmin from creating, updating, or deleting cases (403)', async () => {
    const createRes = await request(app)
      .post('/api/joborders')
      .set('Authorization', `Bearer ${sysadminToken}`)
      .send({ clientID: 1, patientName: 'Test' });
    expect(createRes.status).toBe(403);

    const updateRes = await request(app)
      .put('/api/joborders/1')
      .set('Authorization', `Bearer ${sysadminToken}`)
      .send({ jobOrderStatus: 'completed', completionDate: new Date().toISOString() });
    expect(updateRes.status).toBe(403);

    const delRes = await request(app)
      .delete('/api/joborders/1')
      .set('Authorization', `Bearer ${sysadminToken}`);
    expect(delRes.status).toBe(403);
  });

  it('blocks client from updating or deleting cases and pickups (403)', async () => {
    const putOrder = await request(app)
      .put('/api/joborders/1')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ jobOrderStatus: 'in-progress' });
    expect(putOrder.status).toBe(403);

    const delOrder = await request(app)
      .delete('/api/joborders/1')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(delOrder.status).toBe(403);

    const patchPickup = await request(app)
      .patch('/api/pickups/1')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ status: 'rider_assigned' });
    expect(patchPickup.status).toBe(403);
  });

  it('blocks admin from sysadmin-only user and audit endpoints (403)', async () => {
    const usersRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(usersRes.status).toBe(403);

    const auditRes = await request(app)
      .get('/api/system/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(403);
  });

  it('rejects JWT passed via ?token= query parameter on API routes (401)', async () => {
    const res = await request(app).get(`/api/joborders?token=${adminToken}`);
    expect(res.status).toBe(401);
  });
});

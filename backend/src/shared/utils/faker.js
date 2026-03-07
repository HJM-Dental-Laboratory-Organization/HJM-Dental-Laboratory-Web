/**
 * Faker utility for generating realistic test data
 * Used by seed-fakes.js to populate database with fake data
 */

const { faker } = require('@faker-js/faker');

/**
 * Generate fake clinic data
 */
function generateFakeClinics(count) {
  const clinics = [];
  for (let i = 0; i < count; i++) {
    clinics.push({
      clinicName: faker.company.name(),
      clinicAddress: faker.location.streetAddress()
    });
  }
  return clinics;
}

/**
 * Generate fake client data
 */
function generateFakeClients(count, clinicIds) {
  const clients = [];
  for (let i = 0; i < count; i++) {
    clients.push({
      clientName: faker.company.name(),
      clinicID: clinicIds[Math.floor(Math.random() * clinicIds.length)],
      contactInfo: faker.phone.number()
    });
  }
  return clients;
}

/**
 * Generate fake user data
 */
function generateFakeUsers(count) {
  const roles = ['admin', 'manager', 'technician', 'staff'];
  const statuses = ['active', 'inactive', 'suspended'];
  
  const users = [];
  for (let i = 0; i < count; i++) {
    users.push({
      username: faker.internet.username(),
      email: faker.internet.email(),
      password: faker.internet.password(),
      fullName: faker.person.fullName(),
      role: roles[Math.floor(Math.random() * roles.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)]
    });
  }
  return users;
}

/**
 * Generate fake invitation data
 */
function generateFakeInvitations(count) {
  const roles = ['admin', 'manager', 'technician', 'staff'];
  const invitations = [];
  for (let i = 0; i < count; i++) {
    invitations.push({
      email: faker.internet.email(),
      token: faker.string.alphanumeric(32),
      role: roles[Math.floor(Math.random() * roles.length)]
    });
  }
  return invitations;
}

/**
 * Generate fake job order data
 */
function generateFakeJobOrders(count, clientIds) {
  const statuses = ['new', 'in-progress', 'completed', 'cancelled', 'accepted', 'declined'];
  
  const jobOrders = [];
  for (let i = 0; i < count; i++) {
    const dateAdded = faker.date.past();
    const dueDate = faker.date.future();
    
    jobOrders.push({
      clientID: clientIds[Math.floor(Math.random() * clientIds.length)],
      caseID: Math.floor(Math.random() * 10) + 1,
      technicianID: Math.floor(Math.random() * 10) + 1,
      patientName: faker.person.fullName(),
      dateAdded: dateAdded.toISOString().split('T')[0],
      timeAdded: dateAdded.toTimeString().split(' ')[0],
      jobOrderStatus: statuses[Math.floor(Math.random() * statuses.length)],
      jobOrderDescription: faker.lorem.sentence(),
      jobOrderQuantity: Math.floor(Math.random() * 10) + 1,
      dueDate: dueDate.toISOString().split('T')[0],
      completionDate: Math.random() > 0.5 ? faker.date.past().toISOString().split('T')[0] : null,
      note: faker.lorem.paragraph(),
      remarks: faker.lorem.sentence()
    });
  }
  return jobOrders;
}

/**
 * Generate fake billing data
 */
function generateFakeBilling(count, jobOrderIds) {
  const statuses = ['pending', 'paid', 'cancelled'];
  
  const billings = [];
  for (let i = 0; i < count; i++) {
    const billingDate = faker.date.past();
    
    billings.push({
      jobOrderID: jobOrderIds[Math.floor(Math.random() * jobOrderIds.length)],
      totalAmount: parseFloat((Math.random() * 5000 + 100).toFixed(2)),
      billingDate: billingDate.toISOString().split('T')[0],
      paymentDate: Math.random() > 0.3 ? faker.date.past().toISOString().split('T')[0] : null,
      status: statuses[Math.floor(Math.random() * statuses.length)]
    });
  }
  return billings;
}

/**
 * Generate fake payment data
 */
function generateFakePayments(count, billingIds) {
  const methods = ['cash', 'card', 'online', 'check'];
  
  const payments = [];
  for (let i = 0; i < count; i++) {
    payments.push({
      billingID: billingIds[Math.floor(Math.random() * billingIds.length)],
      paymentMethod: methods[Math.floor(Math.random() * methods.length)],
      amountPaid: parseFloat((Math.random() * 5000 + 100).toFixed(2)),
      paymentDate: faker.date.past().toISOString().split('T')[0],
      referenceNumber: faker.string.alphanumeric(20)
    });
  }
  return payments;
}

module.exports = {
  generateFakeClinics,
  generateFakeClients,
  generateFakeUsers,
  generateFakeInvitations,
  generateFakeJobOrders,
  generateFakeBilling,
  generateFakePayments
};

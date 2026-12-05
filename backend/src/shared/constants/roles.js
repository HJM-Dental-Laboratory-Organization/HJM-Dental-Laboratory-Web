/**
 * Centralized Role-Based Access Control (RBAC) constants and helpers.
 * Single source of truth across backend routes, controllers, and services.
 */

const ROLES = Object.freeze({
  SYSADMIN: 'sysadmin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff',
  TECHNICIAN: 'technician',
  CLIENT: 'client',
  DENTIST: 'dentist',
});

const ALL_ROLES = Object.freeze(Object.values(ROLES));

/** Roles allowed to manage day-to-day lab operations & cases (sysadmin excluded). */
const LAB_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.STAFF,
  ROLES.TECHNICIAN,
]);

/** Roles allowed to mutate case/pickup/billing records (sysadmin is read-only). */
const CASE_WRITE_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.STAFF,
  ROLES.TECHNICIAN,
]);

/** Roles allowed to read all lab data (includes sysadmin for monitoring). */
const LAB_READ_ROLES = Object.freeze([
  ROLES.SYSADMIN,
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.STAFF,
  ROLES.TECHNICIAN,
]);

/** External clinic / dentist portal roles. */
const CLIENT_ROLES = Object.freeze([ROLES.CLIENT, ROLES.DENTIST]);

/** Roles that sysadmin may assign/switch via User Management. */
const ASSIGNABLE_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.STAFF,
  ROLES.TECHNICIAN,
  ROLES.CLIENT,
  ROLES.DENTIST,
]);

const normalizeRole = (role) => String(role || '').toLowerCase().trim();

const isSysAdmin = (user) => normalizeRole(user?.role) === ROLES.SYSADMIN;
const isClientRole = (user) => CLIENT_ROLES.includes(normalizeRole(user?.role));
const isLabReadRole = (user) => LAB_READ_ROLES.includes(normalizeRole(user?.role));
const isCaseWriteRole = (user) =>
  CASE_WRITE_ROLES.includes(normalizeRole(user?.role));

module.exports = {
  ROLES,
  ALL_ROLES,
  LAB_ROLES,
  LAB_READ_ROLES,
  CASE_WRITE_ROLES,
  CLIENT_ROLES,
  ASSIGNABLE_ROLES,
  normalizeRole,
  isSysAdmin,
  isClientRole,
  isLabReadRole,
  isCaseWriteRole,
};

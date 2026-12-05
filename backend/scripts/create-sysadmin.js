#!/usr/bin/env node
/**
 * Bootstrap a System Administrator (sysadmin) account via CLI.
 * Usage: npm run create-sysadmin -- <username> <email> <password> [fullName]
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { createPool, closePool } = require('../src/shared/database/connection');

async function main() {
  const [, , username, email, password, ...nameParts] = process.argv;
  const fullName = nameParts.join(' ').trim() || 'System Administrator';

  if (!username || !email || !password) {
    console.error(
      'Usage: npm run create-sysadmin -- <username> <email> <password> [fullName]',
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  const pool = createPool();
  try {
    const hash = await bcrypt.hash(password, 10);
    const [existing] = await pool.query(
      'SELECT userID FROM user WHERE email = ? OR username = ? LIMIT 1',
      [email, username],
    );

    if (existing.length > 0) {
      await pool.query(
        "UPDATE user SET role = 'sysadmin', status = 'active', password_hash = ?, fullName = ? WHERE userID = ?",
        [hash, fullName, existing[0].userID],
      );
      console.log(`Updated existing user #${existing[0].userID} to sysadmin.`);
    } else {
      const [res] = await pool.query(
        "INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, 'sysadmin', 'active')",
        [username, email, hash, fullName],
      );
      console.log(`Created sysadmin user #${res.insertId} (${email}).`);
    }
  } finally {
    await closePool();
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to create sysadmin:', err.message);
  process.exit(1);
});

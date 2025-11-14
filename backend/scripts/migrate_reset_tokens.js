/**
 * Migration script: convert any existing password reset entries that contain
 * a raw `token` field into hashed `tokenHash` entries. This makes stored
 * tokens secure at rest.
 *
 * Usage:
 *   node backend/scripts/migrate_reset_tokens.js
 *
 * The script will update `backend/data/db.json` in-place.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RESET_TOKEN_SECRET = process.env.RESET_TOKEN_SECRET || null;

function hashTokenValue(token) {
  const t = (token || '').toString();
  if (!t) return '';
  if (RESET_TOKEN_SECRET) return crypto.createHmac('sha256', RESET_TOKEN_SECRET).update(t).digest('hex');
  return crypto.createHash('sha256').update(t).digest('hex');
}

const dbPath = path.join(__dirname, '..', 'data', 'db.json');
if (!fs.existsSync(dbPath)) {
  console.error('db.json not found at', dbPath);
  process.exit(1);
}

const raw = fs.readFileSync(dbPath, 'utf8');
const data = JSON.parse(raw);
data.passwordResets = data.passwordResets || [];

let migrated = 0;
for (let i = 0; i < data.passwordResets.length; i++) {
  const entry = data.passwordResets[i];
  if (entry.token) {
    const token = entry.token;
    const tokenHash = hashTokenValue(token);
    data.passwordResets[i] = {
      tokenHash,
      email: entry.email,
      expiresAt: entry.expiresAt,
      createdAt: entry.createdAt || Date.now()
    };
    migrated++;
  }
}

if (migrated > 0) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Migrated ${migrated} password reset entries to hashed token format.`);
} else {
  console.log('No password reset entries with raw tokens found; nothing to migrate.');
}

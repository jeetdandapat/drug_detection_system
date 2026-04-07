// backend/utils/generateCredentials.js
const crypto = require('crypto');

/**
 * Generate a secure random password with mixed chars
 */
const generatePassword = (length = 12) => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$!';
  const all = upper + lower + digits + special;

  let password = '';
  password += upper[Math.floor(Math.random() * upper.length)];
  password += lower[Math.floor(Math.random() * lower.length)];
  password += digits[Math.floor(Math.random() * digits.length)];
  password += special[Math.floor(Math.random() * special.length)];

  for (let i = 4; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle
  return password.split('').sort(() => 0.5 - Math.random()).join('');
};

/**
 * Generate station login ID
 * Format: STATE-DISTRICTCODE-TIMESTAMP
 */
const generateLoginId = (stateCode, district = 'GEN') => {
  const distCode = district.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X');
  const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${stateCode.toUpperCase()}-${distCode}-${timestamp}`;
};

/**
 * Generate unique station code
 */
const generateStationCode = (stateCode) => {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${stateCode.toUpperCase()}-${rand}`;
};

module.exports = { generatePassword, generateLoginId, generateStationCode };

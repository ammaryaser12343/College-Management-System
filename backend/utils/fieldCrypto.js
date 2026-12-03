const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;   // 96-bit nonce, the size GCM recommends
const TAG_LENGTH = 16;  // 128-bit authentication tag
const VERSION = 'v1';   // lets you rotate the format later

function loadKey() {
  const b64 = process.env.FIELD_ENCRYPTION_KEY;
  if (!b64) throw new Error('FIELD_ENCRYPTION_KEY is not set');
  const key = Buffer.from(b64, 'base64');
  if (key.length !== 32) throw new Error('FIELD_ENCRYPTION_KEY must decode to 32 bytes');
  return key;
}

/**
 * Encrypts one field value. The field name is bound as AAD, so a ciphertext
 * copied from one field into another fails to decrypt.
 * Output format: v1:<iv>:<tag>:<ciphertext>  (all base64)
 */
function encryptField(plaintext, fieldName, key = loadKey()) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  cipher.setAAD(Buffer.from(fieldName, 'utf8'));

  const ciphertext = Buffer.concat([
    cipher.update(String(plaintext), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [VERSION, iv.toString('base64'), tag.toString('base64'), ciphertext.toString('base64')].join(':');
}

/** Decrypts and verifies. Throws if the data, tag, or field name was tampered with. */
function decryptField(token, fieldName, key = loadKey()) {
  const [version, ivB64, tagB64, ctB64] = String(token).split(':');
  if (version !== VERSION || !ivB64 || !tagB64 || !ctB64) {
    throw new Error('Unrecognized ciphertext format');
  }

  const iv = Buffer.from(ivB64, 'base64');
  if (iv.length !== IV_LENGTH) throw new Error('Invalid IV length');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  decipher.setAAD(Buffer.from(fieldName, 'utf8'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(ctB64, 'base64')),
    decipher.final(), // throws on auth failure
  ]);
  return plaintext.toString('utf8');
}

/** Keyed HMAC "blind index" so encrypted fields (email, phone) can still be looked up. */
function blindIndex(value) {
  const key = loadKey();
  // Derive a separate sub-key so the index key is not the encryption key
  const subKey = crypto.createHmac('sha256', key).update('blind-index-v1').digest();
  return crypto
    .createHmac('sha256', subKey)
    .update(String(value).trim().toLowerCase())
    .digest('hex');
}

module.exports = { encryptField, decryptField, blindIndex };
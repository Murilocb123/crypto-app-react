// Web Crypto helpers – simple and readable
const enc = new TextEncoder();
const dec = new TextDecoder();

const toB64 = (buf) => {
  const bytes = buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf;
  let bin = '';
  for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};

const fromB64 = (b64) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
};

export async function encryptSymmetric(plainText, password) {
  if (!password) throw new Error('Informe uma senha (chave simétrica).');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plainText)
  );

  return `${toB64(salt)}.${toB64(iv)}.${toB64(cipher)}`; // salt.iv.cipher (base64)
}

export async function decryptSymmetric(token, password) {
  if (!password) throw new Error('Informe a senha usada na cifragem.');
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Formato inválido. Esperado: salt.iv.cipher (base64).');
  const [saltB64, ivB64, cipherB64] = parts;
  const salt = new Uint8Array(fromB64(saltB64));
  const iv = new Uint8Array(fromB64(ivB64));
  const cipher = fromB64(cipherB64);

  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return dec.decode(plainBuf);
}

// ----- RSA-OAEP (Assimétrica) -----
const stripPem = (pem) => pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
const pemToArrayBuffer = (pem) => fromB64(stripPem(pem));

export async function importPublicKey(pem) {
  const spki = pemToArrayBuffer(pem);
  return crypto.subtle.importKey(
    'spki',
    spki,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt']
  );
}

export async function importPrivateKey(pem) {
  const pkcs8 = pemToArrayBuffer(pem);
  return crypto.subtle.importKey(
    'pkcs8',
    pkcs8,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['decrypt']
  );
}

export async function encryptAsymmetric(plainText, publicPem) {
  if (!publicPem) throw new Error('Cole a chave pública (PEM).');
  const key = await importPublicKey(publicPem);
  const data = enc.encode(plainText);
  const out = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, data);
  return toB64(out);
}

export async function decryptAsymmetric(cipherB64, privatePem) {
  if (!privatePem) throw new Error('Cole a chave privada (PEM).');
  const key = await importPrivateKey(privatePem);
  const data = fromB64(cipherB64);
  const out = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, key, data);
  return dec.decode(out);
}

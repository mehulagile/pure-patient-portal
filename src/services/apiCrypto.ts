import CryptoJS from "crypto-js";

function getEncryptionKeyString(): string {
  const key =
    import.meta.env.VITE_API_ENCRYPTION_KEY ??
    import.meta.env.VITE_REACT_APP_API_ENCRYPTION_KEY;
  if (typeof key !== "string" || key.length === 0) {
    throw new Error(
      "Missing API encryption key: set VITE_API_ENCRYPTION_KEY (or VITE_REACT_APP_API_ENCRYPTION_KEY) to match backend API_ENCRYPTION_KEY."
    );
  }
  return key;
}

function getAesKeyWordArray(): CryptoJS.lib.WordArray {
  return CryptoJS.SHA256(getEncryptionKeyString());
}

export function encryptPayload(data: unknown): { payload: string } {
  const key = getAesKeyWordArray();
  const iv = CryptoJS.lib.WordArray.random(16);
  const plain = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(plain, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const ivBase64 = CryptoJS.enc.Base64.stringify(iv);
  const cipherBase64 = CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
  return { payload: `${ivBase64}:${cipherBase64}` };
}

export function decryptPayload(payload: string): unknown {
  const parts = payload.split(":");
  if (parts.length !== 2) {
    throw new Error(
      'Invalid encrypted payload: expected "base64-iv:base64-ciphertext" format.'
    );
  }
  const [ivB64, cipherB64] = parts;
  if (!ivB64 || !cipherB64) {
    throw new Error("Invalid encrypted payload: IV or ciphertext segment is empty.");
  }

  try {
    const iv = CryptoJS.enc.Base64.parse(ivB64);
    const ciphertext = CryptoJS.enc.Base64.parse(cipherB64);
    const key = getAesKeyWordArray();
    const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext });
    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const utf8 = decrypted.toString(CryptoJS.enc.Utf8);
    if (!utf8) {
      throw new Error("Decryption failed: empty result (wrong key or corrupted data).");
    }
    return JSON.parse(utf8) as unknown;
  } catch (e) {
    if (e instanceof SyntaxError) {
      throw new Error("Invalid encrypted payload: decrypted content is not valid JSON.");
    }
    if (e instanceof Error && e.message.startsWith("Invalid encrypted payload")) {
      throw e;
    }
    if (e instanceof Error && e.message.startsWith("Decryption failed")) {
      throw e;
    }
    const msg = e instanceof Error ? e.message : "unknown error";
    throw new Error(`Decryption failed: ${msg}`);
  }
}

/** Wire JSON envelope: `{ "payload": "<base64-iv>:<base64-ciphertext>" }` */
export function isEncryptedEnvelope(data: unknown): data is { payload: string } {
  if (typeof data !== "object" || data === null) {
    return false;
  }
  if (!("payload" in data)) {
    return false;
  }
  const payload = (data as { payload: unknown }).payload;
  if (typeof payload !== "string") {
    return false;
  }
  const parts = payload.split(":");
  return parts.length === 2 && parts[0].length > 0 && parts[1].length > 0;
}

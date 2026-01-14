export const generateIdentityKey = () => {
  const keyPair = window.crypto.subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: "P-256",
    },
    true,
    ["sign", "verify"]
  );
  return keyPair;
};

export const exportKey = async (key) => {
  const exported = await window.crypto.subtle.exportKey("jwk", key);
  return exported;
};

export const generateEphemeralKey = async () => {
  return window.crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"]
  );
};

export const signData = async (privateKey, data) => {
  const signature = await window.crypto.subtle.sign(
    { name: "ECDSA", hash: { name: "SHA-256" } },
    privateKey,
    data
  );
  return signature;
};

export const verifySignature = async (publicKey, signature, data) => {
  return window.crypto.subtle.verify(
    { name: "ECDSA", hash: { name: "SHA-256" } },
    publicKey,
    signature,
    data
  );
};

export const deriveSessionKey = async (privateKey, publicKey) => {
  // A. Compute Shared Secret (ECDH)
  const sharedSecret = await window.crypto.subtle.deriveBits(
    { name: "ECDH", public: publicKey },
    privateKey,
    256
  );

  const sessionKey = await window.crypto.subtle.importKey(
    "raw",
    sharedSecret,
    { name: "AES-GCM" },
    true,
    ["encrypt", "decrypt"]
  );

  return sessionKey;
};

export const importPublicKey = async (jwk) => {
  return window.crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["verify"]
  );
};

export const importEphemeralKey = async (jwk) => {
  return window.crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    []
  );
};

export const encryptMessage = async (text, sessionKey, sequenceNumber = 0) => {
  // 1. Create a structured payload
  const payload = JSON.stringify({
    content: text,
    timestamp: Date.now(),
    nonce: window.crypto.getRandomValues(new Uint32Array(1))[0], // Nonce for replay defense
    seq: sequenceNumber, // Sequence Number for Replay Protection
  });

  const encoder = new TextEncoder();
  const data = encoder.encode(payload);

  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    sessionKey,
    data
  );

  return { ciphertext, iv };
};

export const decryptMessage = async (
  ciphertext,
  iv,
  sessionKey,
  expectedSequence = 0,
  nonceTracker
) => {
  try {
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      sessionKey,
      ciphertext
    );

    const decoder = new TextDecoder();
    const jsonString = decoder.decode(decryptedBuffer);

    const payload = JSON.parse(jsonString);

    const timeDiff = Date.now() - payload.timestamp;

    if (timeDiff > 60000) {
      const error = new Error("REPLAY_ATTACK: Message is too old.");
      error.type = "REPLAY_ATTACK_DETECTED";
      throw error;
    }

    if (timeDiff < -5000) {
      const error = new Error("Integrity Error: Message from the future?");
      error.type = "REPLAY_ATTACK_DETECTED";
      throw error;
    }

    if (nonceTracker) {
      if (nonceTracker.has(payload.nonce)) {
        const error = new Error("REPLAY_ATTACK: Nonce already processed.");
        error.type = "NONCE_REUSE_DETECTED";
        throw error;
      }
      nonceTracker.add(payload.nonce);
      if (nonceTracker.size > 1024) {
        const iterator = nonceTracker.values();
        const firstNonce = iterator.next().value;
        if (firstNonce !== undefined) {
          nonceTracker.delete(firstNonce);
        }
      }
    }

    if (payload.seq <= expectedSequence) {
      const error = new Error(
        `REPLAY_ATTACK: Sequence ${payload.seq} has already been processed.`
      );
      error.type = "REPLAY_ATTACK_DETECTED";
      throw error;
    }

    return {
      content: payload.content,
      seq: payload.seq,
      nonce: payload.nonce,
      error: null,
    };
  } catch (err) {
    console.error("Security Alert:", err.message);
    return {
      content: `[Blocked: ${err.message}]`,
      seq: expectedSequence,
      error: {
        type: err.type || "DECRYPTION_FAILURE",
        message: err.message,
      },
    };
  }
};

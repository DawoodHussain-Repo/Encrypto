import { openDB } from "idb";

const DB_NAME = "SecureChatDB";
const STORE_NAME = "keystore";

export const initDB = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "username" });
      }
    },
  });
};


export const storePrivateKey = async (username, privateKey) => {
  const db = await initDB();
  await db.put(STORE_NAME, { username, privateKey });
};

export const getPrivateKey = async (username) => {
  const db = await initDB();
  const entry = await db.get(STORE_NAME, username);
  return entry ? entry.privateKey : null;
};

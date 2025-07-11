import { openDatabaseAsync } from 'expo-sqlite';

let db;

export const initDB = async () => {
  db = await openDatabaseAsync('auth.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS auth (
      id INTEGER PRIMARY KEY NOT NULL,
      token TEXT NOT NULL
    );
  `);
};

export const saveToken = async (token) => {
  await db.execAsync('DELETE FROM auth;');
  await db.execAsync('INSERT INTO auth (token) VALUES (?);', [token]);
};

export const getToken = async () => {
  const results = await db.getAllAsync('SELECT token FROM auth LIMIT 1;');
  return results.length > 0 ? results[0].token : null;
};

export const removeToken = async () => {
  await db.execAsync('DELETE FROM auth;');
};

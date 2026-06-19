import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { getDb } from '../database/db';
import { Session, User } from '../types';

const SESSION_KEY = 'auth_session';

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password + salt
  );
}

// A per-app salt is fine for a local-first app where the DB itself is
// sandboxed to the device; for a production backend this would move
// server-side with a per-user salt instead.
const APP_SALT = 'teyzix-core-2026';

export async function registerUser(fullName: string, email: string, password: string): Promise<Session> {
  const db = await getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE email = ?',
    normalizedEmail
  );
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const passwordHash = await hashPassword(password, APP_SALT);
  const createdAt = new Date().toISOString();

  const result = await db.runAsync(
    'INSERT INTO users (fullName, email, passwordHash, createdAt) VALUES (?, ?, ?, ?)',
    fullName.trim(),
    normalizedEmail,
    passwordHash,
    createdAt
  );

  const session: Session = {
    userId: result.lastInsertRowId,
    email: normalizedEmail,
    fullName: fullName.trim(),
    token: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, normalizedEmail + Date.now()),
  };

  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginUser(email: string, password: string): Promise<Session> {
  const db = await getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const user = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE email = ?',
    normalizedEmail
  );
  if (!user) {
    throw new Error('No account found with this email.');
  }

  const passwordHash = await hashPassword(password, APP_SALT);
  if (passwordHash !== user.passwordHash) {
    throw new Error('Incorrect password.');
  }

  const session: Session = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    token: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, user.email + Date.now()),
  };

  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function getStoredSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

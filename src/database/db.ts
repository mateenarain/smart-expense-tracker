import * as SQLite from 'expo-sqlite';

// Single shared database handle. expo-sqlite (new async API, SDK 51) gives
// every screen offline-first persistence with zero network dependency.
let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('expense_tracker.db');
  await dbInstance.execAsync('PRAGMA journal_mode = WAL;');
  await initSchema(dbInstance);
  return dbInstance;
}

async function initSchema(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      description TEXT,
      synced INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users (id)
    );

    CREATE TABLE IF NOT EXISTS income (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      source TEXT,
      synced INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users (id)
    );

    CREATE TABLE IF NOT EXISTS monthly_budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      month TEXT NOT NULL,
      totalBudget REAL NOT NULL,
      UNIQUE(userId, month)
    );

    CREATE TABLE IF NOT EXISTS category_budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      month TEXT NOT NULL,
      category TEXT NOT NULL,
      limitAmount REAL NOT NULL,
      UNIQUE(userId, month, category)
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses (userId, date);
    CREATE INDEX IF NOT EXISTS idx_income_user_date ON income (userId, date);
  `);
}

// Marks all rows with synced = 0 as synced. Called by syncService once
// connectivity is confirmed. Swap the body for a real API call when a
// backend (e.g. Firebase) is wired up.
export async function markAllSynced(userId: number) {
  const db = await getDb();
  await db.runAsync('UPDATE expenses SET synced = 1 WHERE userId = ? AND synced = 0', userId);
  await db.runAsync('UPDATE income SET synced = 1 WHERE userId = ? AND synced = 0', userId);
}

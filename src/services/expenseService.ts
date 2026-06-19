import { getDb } from '../database/db';
import { Expense, TransactionFilter } from '../types';

export async function addExpense(
  userId: number,
  data: Omit<Expense, 'id' | 'userId' | 'synced' | 'createdAt'>
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO expenses (userId, amount, category, date, paymentMethod, description, synced, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    userId,
    data.amount,
    data.category,
    data.date,
    data.paymentMethod,
    data.description ?? '',
    new Date().toISOString()
  );
  return result.lastInsertRowId;
}

export async function updateExpense(
  id: number,
  data: Pick<Expense, 'amount' | 'category' | 'date' | 'paymentMethod' | 'description'>
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE expenses SET amount = ?, category = ?, date = ?, paymentMethod = ?, description = ?, synced = 0
     WHERE id = ?`,
    data.amount,
    data.category,
    data.date,
    data.paymentMethod,
    data.description ?? '',
    id
  );
}

export async function deleteExpense(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
}

export async function getExpenses(userId: number, filter: TransactionFilter = {}): Promise<Expense[]> {
  const db = await getDb();
  let query = 'SELECT * FROM expenses WHERE userId = ?';
  const params: (string | number)[] = [userId];

  if (filter.category && filter.category !== 'All') {
    query += ' AND category = ?';
    params.push(filter.category);
  }
  if (filter.startDate) {
    query += ' AND date >= ?';
    params.push(filter.startDate);
  }
  if (filter.endDate) {
    query += ' AND date <= ?';
    params.push(filter.endDate);
  }
  if (filter.searchText) {
    query += ' AND (description LIKE ? OR category LIKE ?)';
    params.push(`%${filter.searchText}%`, `%${filter.searchText}%`);
  }
  query += ' ORDER BY date DESC, id DESC';

  return db.getAllAsync<Expense>(query, ...params);
}

export async function getTotalExpensesForMonth(userId: number, month: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM expenses
     WHERE userId = ? AND strftime('%Y-%m', date) = ?`,
    userId,
    month
  );
  return row?.total ?? 0;
}

export async function getCategoryTotalsForMonth(
  userId: number,
  month: string
): Promise<{ category: string; total: number }[]> {
  const db = await getDb();
  return db.getAllAsync<{ category: string; total: number }>(
    `SELECT category, COALESCE(SUM(amount), 0) as total FROM expenses
     WHERE userId = ? AND strftime('%Y-%m', date) = ?
     GROUP BY category ORDER BY total DESC`,
    userId,
    month
  );
}

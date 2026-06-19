import { getDb } from '../database/db';
import { Income } from '../types';

export async function addIncome(
  userId: number,
  data: Omit<Income, 'id' | 'userId' | 'synced' | 'createdAt'>
): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO income (userId, amount, category, date, source, synced, createdAt)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
    userId,
    data.amount,
    data.category,
    data.date,
    data.source ?? '',
    new Date().toISOString()
  );
  return result.lastInsertRowId;
}

export async function updateIncome(
  id: number,
  data: Pick<Income, 'amount' | 'category' | 'date' | 'source'>
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE income SET amount = ?, category = ?, date = ?, source = ?, synced = 0 WHERE id = ?`,
    data.amount,
    data.category,
    data.date,
    data.source ?? '',
    id
  );
}

export async function deleteIncome(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM income WHERE id = ?', id);
}

export async function getIncomes(userId: number): Promise<Income[]> {
  const db = await getDb();
  return db.getAllAsync<Income>(
    'SELECT * FROM income WHERE userId = ? ORDER BY date DESC, id DESC',
    userId
  );
}

export async function getTotalIncomeForMonth(userId: number, month: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM income
     WHERE userId = ? AND strftime('%Y-%m', date) = ?`,
    userId,
    month
  );
  return row?.total ?? 0;
}

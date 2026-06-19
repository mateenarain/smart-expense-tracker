import { getDb } from '../database/db';
import { AnalyticsSummary } from '../types';
import { getCategoryTotalsForMonth, getTotalExpensesForMonth } from './expenseService';
import { getTotalIncomeForMonth } from './incomeService';

function lastNMonths(n: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

export async function getAnalyticsSummary(userId: number, month: string): Promise<AnalyticsSummary> {
  const totalIncome = await getTotalIncomeForMonth(userId, month);
  const totalExpenses = await getTotalExpensesForMonth(userId, month);
  const categoryBreakdown = await getCategoryTotalsForMonth(userId, month);

  const months = lastNMonths(6);
  const monthlyTrend = await Promise.all(
    months.map(async (m) => ({
      month: m,
      income: await getTotalIncomeForMonth(userId, m),
      expense: await getTotalExpensesForMonth(userId, m),
    }))
  );

  return {
    totalIncome,
    totalExpenses,
    savings: totalIncome - totalExpenses,
    categoryBreakdown,
    monthlyTrend,
  };
}

export async function getDailyReminderCandidates(userId: number, date: string): Promise<boolean> {
  // Returns true if the user has not logged any expense for the given day yet —
  // used by notificationService to decide whether to fire the daily reminder.
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM expenses WHERE userId = ? AND date = ?',
    userId,
    date
  );
  return (row?.count ?? 0) === 0;
}

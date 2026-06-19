import { getDb } from '../database/db';
import { CategoryBudget, ExpenseCategory, MonthlyBudget } from '../types';
import { getCategoryTotalsForMonth, getTotalExpensesForMonth } from './expenseService';

export async function setMonthlyBudget(userId: number, month: string, totalBudget: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO monthly_budgets (userId, month, totalBudget) VALUES (?, ?, ?)
     ON CONFLICT(userId, month) DO UPDATE SET totalBudget = excluded.totalBudget`,
    userId,
    month,
    totalBudget
  );
}

export async function getMonthlyBudget(userId: number, month: string): Promise<MonthlyBudget | null> {
  const db = await getDb();
  return db.getFirstAsync<MonthlyBudget>(
    'SELECT * FROM monthly_budgets WHERE userId = ? AND month = ?',
    userId,
    month
  );
}

export async function setCategoryBudget(
  userId: number,
  month: string,
  category: ExpenseCategory,
  limitAmount: number
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO category_budgets (userId, month, category, limitAmount) VALUES (?, ?, ?, ?)
     ON CONFLICT(userId, month, category) DO UPDATE SET limitAmount = excluded.limitAmount`,
    userId,
    month,
    category,
    limitAmount
  );
}

export async function getCategoryBudgets(userId: number, month: string): Promise<CategoryBudget[]> {
  const db = await getDb();
  return db.getAllAsync<CategoryBudget>(
    'SELECT * FROM category_budgets WHERE userId = ? AND month = ?',
    userId,
    month
  );
}

export interface BudgetConsumption {
  totalBudget: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  categoryBreakdown: {
    category: string;
    limit: number;
    spent: number;
    percentUsed: number;
    isOverBudget: boolean;
  }[];
}

export async function getBudgetConsumption(userId: number, month: string): Promise<BudgetConsumption> {
  const budget = await getMonthlyBudget(userId, month);
  const totalBudget = budget?.totalBudget ?? 0;
  const spent = await getTotalExpensesForMonth(userId, month);
  const categoryBudgets = await getCategoryBudgets(userId, month);
  const categoryTotals = await getCategoryTotalsForMonth(userId, month);

  const categoryBreakdown = categoryBudgets.map((cb) => {
    const spentInCategory = categoryTotals.find((c) => c.category === cb.category)?.total ?? 0;
    return {
      category: cb.category,
      limit: cb.limitAmount,
      spent: spentInCategory,
      percentUsed: cb.limitAmount > 0 ? (spentInCategory / cb.limitAmount) * 100 : 0,
      isOverBudget: spentInCategory > cb.limitAmount,
    };
  });

  return {
    totalBudget,
    spent,
    remaining: totalBudget - spent,
    percentUsed: totalBudget > 0 ? (spent / totalBudget) * 100 : 0,
    categoryBreakdown,
  };
}

export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer' | 'Mobile Wallet' | 'Other';

export type ExpenseCategory =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Bills & Utilities'
  | 'Entertainment'
  | 'Health'
  | 'Education'
  | 'Rent'
  | 'Groceries'
  | 'Other';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Business'
  | 'Investment'
  | 'Gift'
  | 'Other';

export interface User {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Session {
  userId: number;
  email: string;
  fullName: string;
  token: string;
}

export interface Expense {
  id: number;
  userId: number;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO date string
  paymentMethod: PaymentMethod;
  description: string;
  synced: number; // 0 = pending sync, 1 = synced
  createdAt: string;
}

export interface Income {
  id: number;
  userId: number;
  amount: number;
  category: IncomeCategory;
  date: string;
  source: string;
  synced: number;
  createdAt: string;
}

export interface MonthlyBudget {
  id: number;
  userId: number;
  month: string; // 'YYYY-MM'
  totalBudget: number;
}

export interface CategoryBudget {
  id: number;
  userId: number;
  month: string;
  category: ExpenseCategory;
  limitAmount: number;
}

export interface AnalyticsSummary {
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  categoryBreakdown: { category: string; total: number }[];
  monthlyTrend: { month: string; income: number; expense: number }[];
}

export interface TransactionFilter {
  searchText?: string;
  category?: ExpenseCategory | 'All';
  startDate?: string;
  endDate?: string;
}

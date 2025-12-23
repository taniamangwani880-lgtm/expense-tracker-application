
export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
  note: string;
  isRecurring?: boolean;
}

export interface Budget {
  categoryId: string;
  amount: number;
}

export interface AppState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  currency: string;
  isDarkMode: boolean;
}

export type ViewType = 'dashboard' | 'transactions' | 'budgets' | 'insights' | 'settings';

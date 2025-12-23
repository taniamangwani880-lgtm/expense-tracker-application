
import { Category } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Food & Dining', icon: '🍔', color: '#f87171', type: 'expense' },
  { id: 'cat-2', name: 'Transport', icon: '🚗', color: '#60a5fa', type: 'expense' },
  { id: 'cat-3', name: 'Rent', icon: '🏠', color: '#fb923c', type: 'expense' },
  { id: 'cat-4', name: 'Shopping', icon: '🛍️', color: '#c084fc', type: 'expense' },
  { id: 'cat-5', name: 'Entertainment', icon: '🍿', color: '#f472b6', type: 'expense' },
  { id: 'cat-6', name: 'Bills', icon: '📄', color: '#4ade80', type: 'expense' },
  { id: 'cat-7', name: 'Salary', icon: '💰', color: '#34d399', type: 'income' },
  { id: 'cat-8', name: 'Freelance', icon: '💻', color: '#2dd4bf', type: 'income' },
  { id: 'cat-9', name: 'Other', icon: '📦', color: '#94a3b8', type: 'expense' },
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'JPY', symbol: '¥' },
  { code: 'INR', symbol: '₹' },
];

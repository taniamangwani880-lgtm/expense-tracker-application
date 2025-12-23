
import React, { useMemo, useState, useEffect } from 'react';
import { AppState, Category } from '../types';
import { Wallet, TrendingUp, TrendingDown, Sparkles, ChevronRight, AlertCircle, Target } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { getFinancialAdvice } from '../services/geminiService';

interface DashboardProps {
  state: AppState;
  onViewChange: (view: 'transactions' | 'budgets') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onViewChange }) => {
  const [advice, setAdvice] = useState<string>('');
  const [isAdviceLoading, setIsAdviceLoading] = useState(false);

  useEffect(() => {
    const fetchAdvice = async () => {
      if (state.transactions.length === 0) return;
      setIsAdviceLoading(true);
      const res = await getFinancialAdvice(state.transactions, state.budgets, state.currency);
      setAdvice(res);
      setIsAdviceLoading(false);
    };
    fetchAdvice();
  }, [state.transactions.length]);

  const stats = useMemo(() => {
    const income = state.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = state.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expenses;
    return { income, expenses, balance };
  }, [state.transactions]);

  const chartData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    state.transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });
    
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ 
        name, 
        value,
        color: state.categories.find(c => c.name === name)?.color || '#94a3b8'
      }))
      .sort((a, b) => b.value - a.value);
  }, [state.transactions, state.categories]);

  const budgetProgress = useMemo(() => {
    return state.budgets.map(budget => {
      const category = state.categories.find(c => c.id === budget.categoryId);
      const spent = state.transactions
        .filter(t => t.type === 'expense' && t.category === category?.name)
        .reduce((sum, t) => sum + t.amount, 0);
      const percent = Math.min((spent / budget.amount) * 100, 100);
      return { 
        name: category?.name, 
        spent, 
        limit: budget.amount, 
        percent,
        color: category?.color || '#94a3b8' 
      };
    }).sort((a, b) => b.percent - a.percent).slice(0, 3);
  }, [state.budgets, state.transactions, state.categories]);

  const recentTransactions = [...state.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-100 text-sm font-medium mb-1">Total Balance</p>
            <h3 className="text-3xl font-bold">{state.currency}{stats.balance.toLocaleString()}</h3>
            <div className="mt-4 inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
              <Wallet size={14} /> Current Funds
            </div>
          </div>
          <div className="absolute top-[-10px] right-[-10px] w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium mb-1">Income</p>
            <h3 className="text-2xl font-bold text-emerald-600">{state.currency}{stats.income.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium mb-1">Expenses</p>
            <h3 className="text-2xl font-bold text-rose-500">{state.currency}{stats.expenses.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl">
            <TrendingDown size={24} />
          </div>
        </div>
      </section>

      {/* AI Advice Card */}
      <section className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-3xl border border-indigo-100">
        <div className="flex items-center gap-2 text-indigo-600 mb-3">
          <Sparkles size={20} className="animate-pulse" />
          <h4 className="font-bold">Smart Insights</h4>
        </div>
        <div className="text-gray-700 leading-relaxed text-sm md:text-base italic">
          {isAdviceLoading ? (
            <div className="space-y-2">
              <div className="h-3 bg-indigo-200/50 rounded-full w-3/4 animate-pulse"></div>
              <div className="h-3 bg-indigo-200/50 rounded-full w-1/2 animate-pulse"></div>
            </div>
          ) : (
            advice || "Add more transactions to get personalized financial advice from Gemini."
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-gray-800">Spending Breakdown</h4>
          </div>
          <div className="flex-1 min-h-0">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`${state.currency}${value.toLocaleString()}`, 'Spent']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                No expense data to display
              </div>
            )}
          </div>
        </div>

        {/* Budgets & Limits */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-gray-800">Active Budgets</h4>
            <button 
              onClick={() => onViewChange('budgets')}
              className="text-xs font-bold text-indigo-600 flex items-center hover:underline"
            >
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-6 flex-1">
            {budgetProgress.length > 0 ? (
              budgetProgress.map((bp, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">{bp.name}</span>
                    <span className="text-xs font-bold text-gray-400">{state.currency}{bp.spent.toLocaleString()} / {state.currency}{bp.limit.toLocaleString()}</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${bp.percent}%`, 
                        backgroundColor: bp.percent > 90 ? '#ef4444' : bp.color 
                      }}
                    ></div>
                  </div>
                  {bp.percent > 90 && (
                    <p className="text-[10px] text-rose-500 font-bold flex items-center gap-1">
                      <AlertCircle size={10} /> Near limit!
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-8">
                {/* Fixed: Target icon is now imported correctly */}
                <Target size={40} className="mb-2 opacity-20" />
                <p>No budgets set yet</p>
                <button 
                  onClick={() => onViewChange('budgets')}
                  className="mt-4 text-sm font-bold text-indigo-600"
                >
                  Set a Budget
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h4 className="font-bold text-gray-800">Recent Activity</h4>
          <button 
            onClick={() => onViewChange('transactions')}
            className="text-xs font-bold text-indigo-600 flex items-center hover:underline"
          >
            View History <ChevronRight size={14} />
          </button>
        </div>
        <div className="space-y-4">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((t) => {
              const category = state.categories.find(c => c.name === t.category);
              return (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ backgroundColor: `${category?.color}20`, color: category?.color }}
                    >
                      {category?.icon || '📦'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{t.note || t.category}</p>
                      <p className="text-xs text-gray-400 font-medium">{new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {t.category}</p>
                    </div>
                  </div>
                  <div className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-gray-800'}`}>
                    {t.type === 'income' ? '+' : '-'}{state.currency}{t.amount.toLocaleString()}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-400">
              Your recent transactions will appear here
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;


import React, { useState } from 'react';
import { AppState, Category, Budget } from '../types';
import { Target, Plus, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface BudgetTrackerProps {
  state: AppState;
  onSetBudget: (categoryId: string, amount: number) => void;
  onRemoveBudget: (categoryId: string) => void;
}

const BudgetTracker: React.FC<BudgetTrackerProps> = ({ state, onSetBudget, onRemoveBudget }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [amount, setAmount] = useState('');

  const activeBudgets = state.budgets.map(budget => {
    const category = state.categories.find(c => c.id === budget.categoryId);
    const spent = state.transactions
      .filter(t => t.type === 'expense' && t.category === category?.name)
      .reduce((sum, t) => sum + t.amount, 0);
    const percent = (spent / budget.amount) * 100;
    return { ...budget, category, spent, percent };
  });

  const availableCategories = state.categories.filter(
    c => c.type === 'expense' && !state.budgets.find(b => b.categoryId === c.id)
  );

  const handleSave = () => {
    if (!selectedCatId || !amount) return;
    onSetBudget(selectedCatId, parseFloat(amount));
    setIsAdding(false);
    setSelectedCatId('');
    setAmount('');
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Monthly Budgets</h2>
          <p className="text-sm text-gray-500">Stay on track with your spending goals</p>
        </div>
        {!isAdding && availableCategories.length > 0 && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> New Budget
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex flex-col md:flex-row gap-4 items-end animate-in slide-in-from-top-4">
          <div className="flex-1 w-full space-y-1">
            <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Select Category</label>
            <select
              value={selectedCatId}
              onChange={(e) => setSelectedCatId(e.target.value)}
              className="w-full p-3 bg-white border border-indigo-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Choose a category</option>
              {availableCategories.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 w-full space-y-1">
            <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Monthly Limit ({state.currency})</label>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 bg-white border border-indigo-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={handleSave}
              className="flex-1 md:flex-none px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all"
            >
              Set
            </button>
            <button 
              onClick={() => setIsAdding(false)}
              className="flex-1 md:flex-none px-6 py-3 bg-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-300 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeBudgets.length > 0 ? (
          activeBudgets.map((b) => (
            <div key={b.categoryId} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                    style={{ backgroundColor: `${b.category?.color}20`, color: b.category?.color }}
                  >
                    {b.category?.icon}
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-800">{b.category?.name}</h5>
                    <p className="text-xs text-gray-400">Limit: {state.currency}{b.amount.toLocaleString()}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onRemoveBudget(b.categoryId)}
                  className="text-[10px] font-bold text-rose-500 hover:bg-rose-50 px-2 py-1 rounded"
                >
                  REMOVE
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-gray-400">Spent: {state.currency}{b.spent.toLocaleString()}</span>
                  <span className={b.percent > 100 ? 'text-rose-500' : 'text-gray-500'}>
                    {Math.round(b.percent)}% Used
                  </span>
                </div>
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      b.percent > 100 ? 'bg-rose-500' : b.percent > 85 ? 'bg-orange-400' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(b.percent, 100)}%` }}
                  ></div>
                </div>
              </div>

              {b.percent > 100 ? (
                <div className="flex items-center gap-2 text-rose-500 bg-rose-50 p-3 rounded-2xl text-xs font-bold">
                  <AlertTriangle size={14} />
                  Over budget by {state.currency}{(b.spent - b.amount).toLocaleString()}
                </div>
              ) : b.percent > 85 ? (
                <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-2xl text-xs font-bold">
                  <AlertTriangle size={14} />
                  Almost reached your limit
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-2xl text-xs font-bold">
                  <CheckCircle2 size={14} />
                  Well within budget. Keep it up!
                </div>
              )}
            </div>
          ))
        ) : !isAdding && (
          <div className="md:col-span-2 py-20 bg-white rounded-3xl border border-dashed border-gray-200 flex flex-col items-center">
            <Target size={60} className="text-gray-100 mb-4" />
            <h3 className="text-xl font-bold text-gray-300">No Budgets Active</h3>
            <p className="text-gray-400 max-w-xs text-center mt-2">Setting budgets helps you save money by limiting your spending in specific categories.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetTracker;

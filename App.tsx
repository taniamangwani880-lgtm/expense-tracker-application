
import React, { useState, useEffect } from 'react';
import { AppState, ViewType, Transaction, Category, Budget } from './types';
import { INITIAL_CATEGORIES } from './constants';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import BudgetTracker from './components/BudgetTracker';
import TransactionModal from './components/TransactionModal';
import { Settings as SettingsIcon, Moon, Sun, Trash2, Plus, Info } from 'lucide-react';

const App: React.FC = () => {
  // State Initialization
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('smart_expense_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        // Migration check
        categories: parsed.categories || INITIAL_CATEGORIES,
        budgets: parsed.budgets || [],
      };
    }
    return {
      transactions: [],
      categories: INITIAL_CATEGORIES,
      budgets: [],
      currency: '$',
      isDarkMode: false,
    };
  });

  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('smart_expense_state', JSON.stringify(state));
  }, [state]);

  // Handlers
  const handleSaveTransaction = (data: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      setState(prev => ({
        ...prev,
        transactions: prev.transactions.map(t => 
          t.id === editingTransaction.id ? { ...data, id: t.id } : t
        )
      }));
    } else {
      const newTransaction: Transaction = {
        ...data,
        id: `tr-${Date.now()}`
      };
      setState(prev => ({
        ...prev,
        transactions: [newTransaction, ...prev.transactions]
      }));
    }
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('Delete this transaction?')) {
      setState(prev => ({
        ...prev,
        transactions: prev.transactions.filter(t => t.id !== id)
      }));
    }
  };

  const handleEditClick = (t: Transaction) => {
    setEditingTransaction(t);
    setIsModalOpen(true);
  };

  const handleSetBudget = (categoryId: string, amount: number) => {
    setState(prev => ({
      ...prev,
      budgets: [
        ...prev.budgets.filter(b => b.categoryId !== categoryId),
        { categoryId, amount }
      ]
    }));
  };

  const handleRemoveBudget = (categoryId: string) => {
    setState(prev => ({
      ...prev,
      budgets: prev.budgets.filter(b => b.categoryId !== categoryId)
    }));
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
      setState({
        transactions: [],
        categories: INITIAL_CATEGORIES,
        budgets: [],
        currency: '$',
        isDarkMode: false,
      });
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard state={state} onViewChange={setActiveView as any} />;
      case 'transactions':
        return <TransactionList state={state} onDelete={handleDeleteTransaction} onEdit={handleEditClick} />;
      case 'budgets':
        return <BudgetTracker state={state} onSetBudget={handleSetBudget} onRemoveBudget={handleRemoveBudget} />;
      case 'insights':
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-3xl flex items-center justify-center mb-6">
              <Info size={40} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Advanced Insights Coming Soon</h2>
            <p className="text-gray-500 max-w-sm">We're building deeper analysis features including trend forecasting and multi-currency support.</p>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
            
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h4 className="font-bold">Currency Symbol</h4>
                  <p className="text-xs text-gray-400">Set your preferred currency character</p>
                </div>
                <input 
                  type="text" 
                  maxLength={1}
                  value={state.currency}
                  onChange={(e) => setState(prev => ({ ...prev, currency: e.target.value }))}
                  className="w-12 h-12 text-center text-xl font-bold bg-gray-50 border rounded-xl"
                />
              </div>

              <div className="p-6 border-b flex justify-between items-center opacity-50 cursor-not-allowed">
                <div>
                  <h4 className="font-bold">Dark Mode</h4>
                  <p className="text-xs text-gray-400">Available in Pro version</p>
                </div>
                <button className="w-14 h-8 bg-gray-200 rounded-full relative flex items-center px-1">
                  <div className="w-6 h-6 bg-white rounded-full shadow-md"></div>
                </button>
              </div>

              <div className="p-6 flex justify-between items-center text-rose-600">
                <div>
                  <h4 className="font-bold">Reset All Data</h4>
                  <p className="text-xs text-rose-400">Permanently delete all transactions and settings</p>
                </div>
                <button 
                  onClick={handleClearAll}
                  className="p-3 bg-rose-50 rounded-2xl hover:bg-rose-100 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>

            <div className="bg-indigo-600 p-8 rounded-3xl text-white relative overflow-hidden">
              <h4 className="text-xl font-bold mb-2">SmartExpense Pro</h4>
              <p className="text-indigo-100 text-sm mb-6 max-w-xs">Get AI-driven wealth management, unlimited categories, and cloud sync.</p>
              <button className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold text-sm shadow-xl shadow-indigo-900/20 active:scale-95 transition-all">
                Upgrade Now
              </button>
              <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12">
                <SettingsIcon size={120} />
              </div>
            </div>
          </div>
        );
      default:
        return <Dashboard state={state} onViewChange={setActiveView as any} />;
    }
  };

  return (
    <Layout 
      activeView={activeView} 
      onViewChange={setActiveView} 
      onAddClick={() => {
        setEditingTransaction(null);
        setIsModalOpen(true);
      }}
    >
      {renderView()}
      
      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        categories={state.categories}
        initialData={editingTransaction}
      />
    </Layout>
  );
};

export default App;

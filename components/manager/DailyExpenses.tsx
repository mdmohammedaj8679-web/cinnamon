
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Expense } from '../../types';
import { ArrowLeftIcon, PlusCircleIcon, Trash2Icon } from '../ui/Icons';
import { ExpenseFormModal } from './ExpenseFormModal';

export const DailyExpenses: React.FC = () => {
    // FIX: Destructure state from useAppContext to access expenses.
    const { state: { expenses }, dispatch } = useAppContext();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSaveExpense = (expense: Omit<Expense, 'id'>) => {
        dispatch({ type: 'ADD_EXPENSE', payload: expense });
        setIsModalOpen(false);
    };

    const handleDeleteExpense = (expenseId: string) => {
        if (window.confirm('Are you sure you want to delete this expense record?')) {
            dispatch({ type: 'DELETE_EXPENSE', payload: { expenseId } });
        }
    };

    const groupedExpenses = useMemo(() => {
        const groups: { [key: string]: Expense[] } = {};
        expenses.forEach(expense => {
            const date = expense.date;
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(expense);
        });
        return Object.entries(groups).sort((a,b) => b[0].localeCompare(a[0])); // Sort by date descending
    }, [expenses]);
    
    const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {isModalOpen && <ExpenseFormModal onSave={handleSaveExpense} onCancel={() => setIsModalOpen(false)} />}
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Daily Expenses</h1>
                <button onClick={() => setIsModalOpen(true)} className="flex items-center space-x-2 text-white bg-brand-primary px-4 py-2 rounded-lg hover:bg-brand-text transition">
                    <PlusCircleIcon className="w-5 h-5" />
                    <span>Add Expense</span>
                </button>
            </header>

            <main className="flex-grow p-4 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white p-4 rounded-lg shadow mb-6 text-center">
                        <h2 className="text-lg text-brand-secondary">Total Expenses Recorded</h2>
                        <p className="text-3xl font-bold text-brand-primary">₹{totalExpense.toFixed(2)}</p>
                    </div>
                    {groupedExpenses.length > 0 ? (
                        <div className="space-y-6">
                            {groupedExpenses.map(([date, expensesOnDate]) => (
                                <div key={date} className="bg-white rounded-lg shadow p-4">
                                    <h3 className="font-bold text-lg mb-2 border-b pb-2">{new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                                    <ul className="divide-y divide-gray-200">
                                        {expensesOnDate.map(expense => (
                                            <li key={expense.id} className="py-3 flex justify-between items-center">
                                                <div>
                                                    <p className="font-semibold text-brand-text">{expense.category}{expense.category === 'Other' ? `: ${expense.itemName}` : ''}</p>
                                                    <p className="text-gray-500">Amount: <span className="font-bold">₹{expense.amount.toFixed(2)}</span></p>
                                                </div>
                                                <button onClick={() => handleDeleteExpense(expense.id)} className="text-brand-danger hover:text-red-800">
                                                    <Trash2Icon className="w-5 h-5" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                         <p className="text-center text-gray-500 mt-16">No expenses recorded yet. Click 'Add Expense' to start.</p>
                    )}
                </div>
            </main>
        </div>
    );
};

import React, { useState } from 'react';
import { Expense, ExpenseCategory } from '../../types';

interface ExpenseFormModalProps {
    onSave: (expense: Omit<Expense, 'id'>) => void;
    onCancel: () => void;
}

const expenseCategories: ExpenseCategory[] = ['Vegetable', 'Dairy', 'Alcohol', 'Other'];

export const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({ onSave, onCancel }) => {
    const [category, setCategory] = useState<ExpenseCategory>('Vegetable');
    const [itemName, setItemName] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); // YYYY-MM-DD

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const expenseData: Omit<Expense, 'id'> = {
            date,
            category,
            amount: parseFloat(amount),
            ...(category === 'Other' && { itemName }),
        };
        onSave(expenseData);
    };
    
    const isFormInvalid = !amount || parseFloat(amount) <= 0 || (category === 'Other' && !itemName.trim());

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-semibold mb-4">Add New Expense</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-gray-700">Date</label>
                        <input
                            id="date"
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                        <select
                            id="category"
                            value={category}
                            onChange={e => setCategory(e.target.value as ExpenseCategory)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            required
                        >
                            {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    {category === 'Other' && (
                        <div>
                            <label htmlFor="itemName" className="block text-sm font-medium text-gray-700">Item Name</label>
                            <input
                                id="itemName"
                                type="text"
                                value={itemName}
                                onChange={e => setItemName(e.target.value)}
                                className="mt-1 block w-full p-2 border rounded-md"
                                placeholder="e.g., Cleaning Supplies"
                                required
                            />
                        </div>
                    )}
                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                        <input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            placeholder="0.00"
                            required
                            min="0.01"
                            step="0.01"
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-2">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" disabled={isFormInvalid} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Save Expense</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
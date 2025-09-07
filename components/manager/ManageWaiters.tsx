

import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { User } from '../../types';
import { ArrowLeftIcon, PlusCircleIcon, PencilIcon, Trash2Icon } from '../ui/Icons';
import { WaiterFormModal } from './WaiterFormModal';
import { useNavigate } from 'react-router-dom';

export const ManageWaiters: React.FC = () => {
    // FIX: Destructure state from useAppContext to access users.
    const { state: { users }, dispatch } = useAppContext();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWaiter, setEditingWaiter] = useState<User | null>(null);

    const waiters = users.filter(u => u.role === 'waiter');

    const handleAdd = () => {
        setEditingWaiter(null);
        setIsModalOpen(true);
    };

    const handleEdit = (waiter: User) => {
        setEditingWaiter(waiter);
        setIsModalOpen(true);
    };

    const handleDelete = (userId: string) => {
        if (window.confirm('Are you sure you want to delete this waiter?')) {
            dispatch({ type: 'DELETE_USER', payload: { userId } });
        }
    };
    
    const handleSave = (waiter: User) => {
        if (editingWaiter) {
            dispatch({ type: 'UPDATE_USER', payload: waiter });
        } else {
            const newUser = { ...waiter, id: `user-${Date.now()}`};
            dispatch({ type: 'ADD_USER', payload: newUser });
        }
        setIsModalOpen(false);
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {isModalOpen && <WaiterFormModal waiter={editingWaiter} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />}
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Manage Waiters</h1>
                <button onClick={handleAdd} className="flex items-center space-x-2 text-white bg-brand-primary px-4 py-2 rounded-lg hover:bg-brand-text transition">
                    <PlusCircleIcon className="w-5 h-5" />
                    <span>Add Waiter</span>
                </button>
            </header>

            <main className="flex-grow p-4 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <ul className="divide-y divide-gray-200">
                            {waiters.map(waiter => (
                                <li key={waiter.id} className="px-6 py-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-lg font-medium text-brand-text">{waiter.name}</p>
                                        <p className="text-sm text-gray-500">ID: {waiter.id}</p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <button onClick={() => handleEdit(waiter)} className="text-blue-600 hover:text-blue-800">
                                            <PencilIcon className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDelete(waiter.id)} className="text-brand-danger hover:text-red-800">
                                            <Trash2Icon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {waiters.length === 0 && <p className="text-center text-gray-500 mt-8">No waiters found. Click 'Add Waiter' to create one.</p>}
                </div>
            </main>
        </div>
    );
};


import React, { useState, useEffect } from 'react';
import { User } from '../../types';

interface WaiterFormModalProps {
    waiter: User | null;
    onSave: (waiter: User) => void;
    onCancel: () => void;
}

export const WaiterFormModal: React.FC<WaiterFormModalProps> = ({ waiter, onSave, onCancel }) => {
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');

    useEffect(() => {
        if (waiter) {
            setName(waiter.name);
            setPin(waiter.pin);
        } else {
            setName('');
            setPin('');
        }
    }, [waiter]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const waiterData: User = {
            id: waiter?.id || '',
            name,
            pin,
            role: 'waiter',
        };
        onSave(waiterData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-semibold mb-4">{waiter ? 'Edit Waiter' : 'Add New Waiter'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="pin" className="block text-sm font-medium text-gray-700">4-Digit PIN</label>
                        <input
                            id="pin"
                            type="password"
                            value={pin}
                            onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            className="mt-1 block w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            pattern="\d{4}"
                            title="PIN must be 4 digits"
                            required
                            maxLength={4}
                            inputMode="numeric"
                        />
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" disabled={!name.trim() || pin.length !== 4} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
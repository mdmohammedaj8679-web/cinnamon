

import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { UtensilsIcon } from './ui/Icons';

export const LoginPage: React.FC = () => {
    // FIX: Destructure state from useAppContext to access users.
    const { state: { users }, dispatch } = useAppContext();
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [pin, setPin] = useState<string>('');
    const [error, setError] = useState<string>('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const user = users.find(u => u.id === selectedUserId);
        if (user && user.pin === pin) {
            dispatch({ type: 'LOGIN', payload: user });
            setError('');
        } else {
            setError('Invalid user or PIN.');
            setPin('');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-brand-background">
            <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <UtensilsIcon className="w-12 h-12 mx-auto text-brand-primary" />
                    <h1 className="mt-4 text-3xl font-bold text-brand-text">Cinnamon Resto</h1>
                    <p className="text-brand-secondary">Please sign in to continue</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label htmlFor="user" className="block text-sm font-medium text-gray-700">
                            Select User
                        </label>
                        <select
                            id="user"
                            value={selectedUserId}
                            onChange={(e) => {
                                setSelectedUserId(e.target.value);
                                setError('');
                            }}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                            required
                        >
                            <option value="" disabled>-- Select a user --</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="pin" className="block text-sm font-medium text-gray-700">
                            PIN
                        </label>
                        <input
                            id="pin"
                            type="password"
                            value={pin}
                            onChange={(e) => {
                                // Sanitize input to only allow digits and cap length
                                const sanitizedPin = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setPin(sanitizedPin);
                                setError('');
                            }}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                            maxLength={4}
                            pattern="\d{4}"
                            inputMode="numeric"
                            required
                        />
                    </div>
                    {error && <p className="text-sm text-center text-red-600">{error}</p>}
                    <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-text focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400"
                            disabled={!selectedUserId || pin.length < 4}
                        >
                            Login
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

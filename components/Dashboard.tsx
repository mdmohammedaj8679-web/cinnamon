
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LogOutIcon, UtensilsIcon } from './ui/Icons';
import { ManagerDashboard } from './manager/ManagerDashboard';
import { TableLayout } from './TableLayout';

export const Dashboard: React.FC = () => {
    // FIX: Destructure state from useAppContext to access user.
    const { state: { user }, dispatch } = useAppContext();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    const isManager = user?.role === 'manager';

    return (
        <div className="flex flex-col h-screen bg-brand-background">
            <header className="bg-white shadow-md p-4 flex items-center justify-between sticky top-0 z-10">
                <div>
                    <h1 className="text-xl font-bold text-brand-text">Cinnamon Resto</h1>
                    <p className="text-sm text-brand-secondary">Welcome, {user?.name}!</p>
                </div>
                <div className="flex items-center space-x-4">
                    {isManager && (
                         <button onClick={() => navigate('/take-order')} className="flex items-center space-x-2 text-brand-primary hover:text-green-800 transition p-2 rounded-lg hover:bg-green-50 font-semibold">
                            <UtensilsIcon className="w-5 h-5" />
                            <span>Take Order</span>
                        </button>
                    )}
                    <button onClick={handleLogout} className="flex items-center space-x-2 text-brand-danger hover:text-red-800 transition p-2 rounded-lg hover:bg-red-50">
                        <LogOutIcon className="w-5 h-5" />
                        <span className="font-semibold">Logout</span>
                    </button>
                </div>
            </header>
            
            <main className="flex-grow p-4 overflow-y-auto">
                {isManager ? <ManagerDashboard /> : <TableLayout />}
            </main>
        </div>
    );
};

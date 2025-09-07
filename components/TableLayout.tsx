
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Table } from '../types';
import { UtensilsIcon, BedIcon, ArrowLeftIcon } from './ui/Icons';

export const TableLayout: React.FC = () => {
    // FIX: Destructure state from useAppContext to access tables and user.
    const { state: { tables, user } } = useAppContext();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'tables' | 'rooms'>('tables');

    const isManager = user?.role === 'manager';

    const handleTableClick = (table: Table) => {
        if (table.status === 'vacant') {
            navigate(`/order/${table.id}`);
        } else if (table.activeOrderId) {
            navigate(`/bill/${table.activeOrderId}`);
        }
    };

    const tablesList = tables.filter(t => t.type === 'table');
    const roomsList = tables.filter(t => t.type === 'room');

    const renderTableGrid = (list: Table[]) => (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {list.map(table => (
                <button
                    key={table.id}
                    onClick={() => handleTableClick(table)}
                    className={`aspect-square rounded-lg flex flex-col items-center justify-center p-2 text-white font-bold transition-transform transform hover:scale-105 shadow-lg ${
                        table.status === 'vacant' ? 'bg-brand-success' : 'bg-brand-danger'
                    }`}
                >
                    {table.type === 'table' ? <UtensilsIcon className="w-8 h-8 mb-2" /> : <BedIcon className="w-8 h-8 mb-2" />}
                    <span className="text-sm text-center">{table.name}</span>
                </button>
            ))}
        </div>
    );

    return (
        <div>
            {isManager && (
                 <div className="flex items-center mb-6">
                    <button onClick={() => navigate('/')} className="flex items-center space-x-2 text-brand-primary p-2 rounded-lg hover:bg-brand-accent transition">
                        <ArrowLeftIcon className="w-6 h-6" />
                        <span className="font-semibold text-lg">Back to Dashboard</span>
                    </button>
                </div>
            )}
            <div className="mb-4 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('tables')}
                        className={`${
                            activeTab === 'tables'
                            ? 'border-brand-primary text-brand-primary'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        Tables ({tablesList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('rooms')}
                        className={`${
                            activeTab === 'rooms'
                            ? 'border-brand-primary text-brand-primary'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                        Rooms ({roomsList.length})
                    </button>
                </nav>
            </div>
            
            {activeTab === 'tables' && renderTableGrid(tablesList)}
            {activeTab === 'rooms' && renderTableGrid(roomsList)}
        </div>
    );
};

import React from 'react';
import { InventoryItem, StockHistoryEntry } from '../../types';
import { XIcon } from '../ui/Icons';

interface StockHistoryModalProps {
    item: InventoryItem | null;
    onClose: () => void;
}

const getActionStyle = (action: StockHistoryEntry['action']) => {
    switch(action) {
        case 'sale':
            return 'bg-red-100 text-red-800';
        case 'void':
            return 'bg-yellow-100 text-yellow-800';
        case 'stock_received':
            return 'bg-green-100 text-green-800';
        case 'stock_adjusted':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

export const StockHistoryModal: React.FC<StockHistoryModalProps> = ({ item, onClose }) => {
    if (!item) return null;

    const sortedHistory = [...item.history].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl flex flex-col" style={{maxHeight: '90vh'}}>
                <header className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-brand-text">Stock History</h2>
                        <p className="text-sm text-gray-500">{item.name}</p>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <XIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </header>

                <main className="flex-grow p-4 overflow-y-auto">
                    {sortedHistory.length > 0 ? (
                        <div className="overflow-x-auto border rounded-lg">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-100 text-gray-600 uppercase text-xs sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2">Date</th>
                                        <th className="px-4 py-2">Action</th>
                                        <th className="px-4 py-2 text-center">Change</th>
                                        <th className="px-4 py-2 text-center">New Stock</th>
                                        <th className="px-4 py-2">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700">
                                    {sortedHistory.map((entry, index) => (
                                        <tr key={index} className="border-b hover:bg-gray-50">
                                            <td className="px-4 py-2 whitespace-nowrap">{new Date(entry.timestamp).toLocaleString()}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getActionStyle(entry.action)}`}>
                                                    {entry.action.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className={`px-4 py-2 text-center font-bold ${entry.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.quantityChange > 0 ? `+${entry.quantityChange}` : entry.quantityChange}
                                            </td>
                                            <td className="px-4 py-2 text-center font-semibold">{entry.newStockLevel}</td>
                                            <td className="px-4 py-2 text-xs italic text-gray-500">{entry.details}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 mt-8">No stock history recorded for this item yet.</p>
                    )}
                </main>

                 <footer className="p-4 border-t bg-gray-50 flex-shrink-0">
                    <button onClick={onClose} className="w-full py-2 bg-gray-200 rounded-md hover:bg-gray-300">Close</button>
                </footer>
            </div>
        </div>
    );
};
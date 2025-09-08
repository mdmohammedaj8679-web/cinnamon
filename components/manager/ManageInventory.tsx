import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { InventoryItem } from '../../types';
import { ArrowLeftIcon, PlusCircleIcon, PencilIcon, Trash2Icon, SearchIcon, HistoryIcon } from '../ui/Icons';
import { InventoryItemFormModal } from './InventoryItemFormModal';
import { StockHistoryModal } from './StockHistoryModal';

export const ManageInventory: React.FC = () => {
    const { state: { inventoryItems }, dispatch } = useAppContext();
    const navigate = useNavigate();
    
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredItems = useMemo(() => {
        const sortedItems = [...inventoryItems].sort((a, b) => a.name.localeCompare(b.name));
        if (!searchTerm.trim()) {
            return sortedItems;
        }
        const lowercasedTerm = searchTerm.toLowerCase();
        return sortedItems.filter(item =>
            item.name.toLowerCase().includes(lowercasedTerm) ||
            item.category.toLowerCase().includes(lowercasedTerm)
        );
    }, [inventoryItems, searchTerm]);

    const handleAddItem = () => {
        setSelectedItem(null);
        setIsFormModalOpen(true);
    };

    const handleEditItem = (item: InventoryItem) => {
        setSelectedItem(item);
        setIsFormModalOpen(true);
    };

    const handleShowHistory = (item: InventoryItem) => {
        setSelectedItem(item);
        setIsHistoryModalOpen(true);
    };

    const handleDeleteItem = (itemId: string) => {
        if (window.confirm('Are you sure you want to delete this inventory item?')) {
            dispatch({ type: 'DELETE_INVENTORY_ITEM', payload: { itemId } });
        }
    };

    const handleSaveItem = (item: Omit<InventoryItem, 'id' | 'history'> | InventoryItem) => {
        if ('id' in item && item.id) {
            dispatch({ type: 'UPDATE_INVENTORY_ITEM', payload: item as InventoryItem });
        } else {
            dispatch({ type: 'ADD_INVENTORY_ITEM', payload: item as Omit<InventoryItem, 'id' | 'history'> });
        }
        setIsFormModalOpen(false);
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {isFormModalOpen && (
                <InventoryItemFormModal 
                    item={selectedItem} 
                    onSave={handleSaveItem} 
                    onCancel={() => setIsFormModalOpen(false)} 
                />
            )}

            {isHistoryModalOpen && (
                <StockHistoryModal
                    item={selectedItem}
                    onClose={() => setIsHistoryModalOpen(false)}
                />
            )}

            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Manage Inventory</h1>
                <button onClick={handleAddItem} className="flex items-center space-x-2 text-white bg-brand-primary px-4 py-2 rounded-lg hover:bg-brand-text transition">
                    <PlusCircleIcon className="w-5 h-5" />
                    <span>Add Item</span>
                </button>
            </header>

            <div className="p-4 bg-white border-b">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                    <input
                        type="text"
                        placeholder="Search by name or category..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-md"
                    />
                </div>
            </div>

            <main className="flex-grow p-4 overflow-y-auto">
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                            <tr>
                                <th scope="col" className="px-6 py-3">Item Name</th>
                                <th scope="col" className="px-6 py-3">Category</th>
                                <th scope="col" className="px-6 py-3">Sold</th>
                                <th scope="col" className="px-6 py-3">Available Stock</th>
                                <th scope="col" className="px-6 py-3">Low Stock At</th>
                                <th scope="col" className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map(item => {
                                const isLowStock = item.stock <= item.lowStockThreshold;
                                return (
                                <tr key={item.id} className={`border-b ${isLowStock ? 'bg-red-50' : 'bg-white'}`}>
                                    <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                                    <td className="px-6 py-4">{item.category}</td>
                                    <td className="px-6 py-4 font-semibold text-gray-700">{item.sold} {item.unit}</td>
                                    <td className={`px-6 py-4 font-bold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                                        {item.stock} {item.unit}
                                    </td>
                                    <td className="px-6 py-4">{item.lowStockThreshold} {item.unit}</td>
                                    <td className="px-6 py-4 flex items-center justify-center space-x-2">
                                        <button onClick={() => handleShowHistory(item)} className="text-gray-600 hover:text-gray-800" title="View Stock History">
                                            <HistoryIcon className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleEditItem(item)} className="text-blue-600 hover:text-blue-800" title="Edit Item">
                                            <PencilIcon className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDeleteItem(item.id)} className="text-brand-danger hover:text-red-800" title="Delete Item">
                                            <Trash2Icon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                     {filteredItems.length === 0 && (
                        <p className="text-center text-gray-500 p-8">
                            {searchTerm ? "No items match your search." : "Your inventory is empty. Click 'Add Item' to get started."}
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
};
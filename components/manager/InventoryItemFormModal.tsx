import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../../types';

interface InventoryItemFormModalProps {
    item: InventoryItem | null;
    // Fix: Correct onSave type to match what the reducer expects for new items.
    onSave: (item: Omit<InventoryItem, 'id' | 'history'> | InventoryItem) => void;
    onCancel: () => void;
}

const inventoryCategories = ['Beer', 'Goan Drinks', 'Alcopop', 'Soft Drinks', 'Water', 'Energy Drinks', 'Mixers', 'Other'];

export const InventoryItemFormModal: React.FC<InventoryItemFormModalProps> = ({ item, onSave, onCancel }) => {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [otherCategory, setOtherCategory] = useState('');
    const [unit, setUnit] = useState('');
    const [stock, setStock] = useState('');
    const [lowStockThreshold, setLowStockThreshold] = useState('');

    useEffect(() => {
        if (item) {
            setName(item.name);
            setUnit(item.unit);
            setStock(item.stock.toString());
            setLowStockThreshold(item.lowStockThreshold.toString());

            if (inventoryCategories.includes(item.category)) {
                setCategory(item.category);
                setOtherCategory('');
            } else {
                setCategory('Other');
                setOtherCategory(item.category);
            }
        } else {
            // Reset for new item
            setName('');
            setCategory('');
            setOtherCategory('');
            setUnit('');
            setStock('');
            setLowStockThreshold('');
        }
    }, [item]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalCategory = category === 'Other' ? otherCategory : category;

        if (item) {
            // Editing an existing item
            const newStockValue = parseFloat(stock) || 0;

            // Fix: Added missing 'history' property.
            // Fix: Corrected 'sold' logic to preserve count instead of resetting it.
            const updatedItem: InventoryItem = {
                id: item.id,
                name,
                category: finalCategory,
                unit,
                stock: newStockValue,
                lowStockThreshold: parseFloat(lowStockThreshold) || 0,
                sold: item.sold,
                menuItemId: item.menuItemId,
                history: item.history,
            };
            onSave(updatedItem);
        } else {
            // Adding a new item
            // Fix: Changed type to Omit<InventoryItem, 'id' | 'history'> to satisfy onSave prop and reducer payload.
            const newItem: Omit<InventoryItem, 'id' | 'history'> = {
                name,
                category: finalCategory,
                unit,
                stock: parseFloat(stock) || 0,
                lowStockThreshold: parseFloat(lowStockThreshold) || 0,
                sold: 0, // New items always start with 0 sold
            };
            onSave(newItem);
        }
    };
    
    const isFormInvalid = !name.trim() || !category || (category === 'Other' && !otherCategory.trim()) || !unit.trim() || !stock || !lowStockThreshold;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white rounded-lg p-6 w-full max-w-lg space-y-4">
                <h3 className="text-xl font-semibold">{item ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Item Name</label>
                        <input id="name" type="text" value={name} onChange={e => setName(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required autoFocus />
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                        <select id="category" value={category} onChange={e => setCategory(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required>
                            <option value="" disabled>Select a category</option>
                            {inventoryCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                </div>

                {category === 'Other' && (
                    <div>
                        <label htmlFor="otherCategory" className="block text-sm font-medium text-gray-700">Custom Category Name</label>
                        <input id="otherCategory" type="text" value={otherCategory} onChange={e => setOtherCategory(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required placeholder="e.g., Cleaning Supplies" />
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <div>
                        <label htmlFor="stock" className="block text-sm font-medium text-gray-700">Current Stock</label>
                        <input id="stock" type="number" value={stock} onChange={e => setStock(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required min="0" step="any" />
                    </div>
                     <div>
                        <label htmlFor="unit" className="block text-sm font-medium text-gray-700">Unit</label>
                        <input id="unit" type="text" value={unit} onChange={e => setUnit(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required placeholder="e.g., kg, bottle, piece"/>
                    </div>
                    <div>
                        <label htmlFor="threshold" className="block text-sm font-medium text-gray-700">Low Stock Alert At</label>
                        <input id="threshold" type="number" value={lowStockThreshold} onChange={e => setLowStockThreshold(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md" required min="0" step="any" />
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                    <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                    <button type="submit" disabled={isFormInvalid} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Save Item</button>
                </div>
            </form>
        </div>
    );
};
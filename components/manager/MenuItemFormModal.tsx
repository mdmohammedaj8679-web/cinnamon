import React, { useState, useEffect, useMemo } from 'react';
import { MenuItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface MenuItemFormModalProps {
    item: MenuItem | null;
    categoryName: string;
    allCategories: string[];
    onSave: (item: MenuItem, categoryName: string, linkedInventoryId: string | null) => void;
    onCancel: () => void;
}

export const MenuItemFormModal: React.FC<MenuItemFormModalProps> = ({ item, categoryName, allCategories, onSave, onCancel }) => {
    const { state } = useAppContext();
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(categoryName);
    const [linkedInventoryItemId, setLinkedInventoryItemId] = useState<string>('');

    const availableInventoryItems = useMemo(() => {
        return state.inventoryItems.filter(inv => 
            !inv.menuItemId || (item && inv.menuItemId === item.id)
        );
    }, [state.inventoryItems, item]);

    useEffect(() => {
        if (item) {
            setName(item.name);
            setPrice(item.price.toString());
            setDescription(item.description || '');
            setSelectedCategory(categoryName);

            const linkedInv = state.inventoryItems.find(inv => inv.menuItemId === item.id);
            setLinkedInventoryItemId(linkedInv ? linkedInv.id : '');
        }
    }, [item, categoryName, state.inventoryItems]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const updatedItem: MenuItem = {
            id: item?.id || '',
            name,
            price: parseFloat(price),
            description: description.trim() || undefined,
            manualPrice: item?.manualPrice,
            options: item?.options,
        };
        onSave(updatedItem, selectedCategory, linkedInventoryItemId || null);
    };

    const isFormInvalid = !name.trim() || !price || parseFloat(price) < 0 || !selectedCategory;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-semibold mb-4">{item?.id ? 'Edit' : 'Add'} Menu Item</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                         <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                         <select
                            id="category"
                            value={selectedCategory}
                            onChange={e => setSelectedCategory(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            required
                         >
                            <option value="" disabled>-- Select a Category --</option>
                            {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                         </select>
                    </div>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Item Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            required
                            autoFocus
                        />
                    </div>
                    <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price (₹)</label>
                        <input
                            id="price"
                            type="number"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                            required
                            min="0"
                            step="0.01"
                        />
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description (Optional)</label>
                        <input
                            id="description"
                            type="text"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md"
                        />
                    </div>
                    <div>
                        <label htmlFor="inventoryLink" className="block text-sm font-medium text-gray-700">Link to Inventory Item (for auto-deduction)</label>
                        <select
                            id="inventoryLink"
                            value={linkedInventoryItemId}
                            onChange={e => setLinkedInventoryItemId(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md bg-gray-50"
                        >
                            <option value="">-- Not Linked --</option>
                            {availableInventoryItems.map(inv => (
                                <option key={inv.id} value={inv.id}>{inv.name} ({inv.stock} {inv.unit})</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Only unlinked inventory items are shown here.</p>
                    </div>
                    <div className="flex justify-end space-x-3 pt-2">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" disabled={isFormInvalid} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
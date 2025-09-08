import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { MenuCategory, MenuItem } from '../../types';
import { ArrowLeftIcon, PlusCircleIcon, PencilIcon, Trash2Icon, SearchIcon } from '../ui/Icons';
import { MenuItemFormModal } from './MenuItemFormModal';

export const ManageMenu: React.FC = () => {
    const { state: { menu }, dispatch } = useAppContext();
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<{item: MenuItem, categoryName: string} | null>(null);
    const [activeAccordion, setActiveAccordion] = useState<string | null>(null);

    const filteredMenu = useMemo((): MenuCategory[] => {
        if (!searchTerm.trim()) {
            return menu;
        }
        return menu
            .map(category => ({
                ...category,
                items: category.items.filter(item =>
                    item.name.toLowerCase().includes(searchTerm.toLowerCase())
                ),
            }))
            .filter(category => category.items.length > 0);
    }, [menu, searchTerm]);
    
    const handleToggleAccordion = (categoryName: string) => {
        setActiveAccordion(prev => prev === categoryName ? null : categoryName);
    };

    const handleAddItem = (categoryName: string) => {
        setEditingItem({ item: { id: '', name: '', price: 0 }, categoryName });
        setIsModalOpen(true);
    };

    const handleEditItem = (item: MenuItem, categoryName: string) => {
        setEditingItem({ item, categoryName });
        setIsModalOpen(true);
    };

    const handleDeleteItem = (itemId: string, categoryName: string) => {
        if (window.confirm('Are you sure you want to delete this menu item? This cannot be undone.')) {
            dispatch({ type: 'DELETE_MENU_ITEM', payload: { categoryName, itemId } });
        }
    };
    
    const handleSaveItem = (item: MenuItem, categoryName: string, linkedInventoryId: string | null) => {
        if (item.id) { // Editing existing item
            dispatch({ type: 'UPDATE_MENU_ITEM', payload: { categoryName, item } });
            dispatch({ type: 'UPDATE_INVENTORY_LINK', payload: { menuItemId: item.id, newInventoryItemId: linkedInventoryId }});
        } else { // Adding new item
            const newItem = { ...item, id: `menu-${Date.now()}`};
            dispatch({ type: 'ADD_MENU_ITEM', payload: { categoryName, item: newItem } });
            if (linkedInventoryId) {
                dispatch({ type: 'UPDATE_INVENTORY_LINK', payload: { menuItemId: newItem.id, newInventoryItemId: linkedInventoryId }});
            }
        }
        setIsModalOpen(false);
        setEditingItem(null);
    };


    return (
        <div className="flex flex-col h-screen bg-gray-50">
             {isModalOpen && (
                <MenuItemFormModal 
                    item={editingItem?.item || null} 
                    categoryName={editingItem?.categoryName || ''} 
                    allCategories={menu.map(c => c.name)}
                    onSave={handleSaveItem} 
                    onCancel={() => {
                        setIsModalOpen(false);
                        setEditingItem(null);
                    }} 
                />
            )}
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Manage Menu</h1>
                <div className="w-10"></div>
            </header>
            
            <div className="p-4">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                    <input
                        type="text"
                        placeholder="Search for any menu item..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full p-3 pl-10 border rounded-lg shadow-sm"
                    />
                </div>
            </div>

            <main className="flex-grow p-4 pt-0 overflow-y-auto">
                <div className="space-y-2">
                    {filteredMenu.map(category => (
                        <div key={category.name} className="bg-white rounded-lg shadow-md overflow-hidden">
                            <button 
                                className="w-full p-4 flex justify-between items-center text-left font-bold text-lg text-brand-text"
                                onClick={() => handleToggleAccordion(category.name)}
                            >
                                <span>{category.name} ({category.items.length})</span>
                                <span className={`transform transition-transform ${activeAccordion === category.name ? 'rotate-180' : ''}`}>▼</span>
                            </button>
                            {activeAccordion === category.name && (
                                <div className="border-t">
                                    <ul className="divide-y divide-gray-200">
                                         {category.items.sort((a, b) => a.name.localeCompare(b.name)).map(item => (
                                            <li key={item.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50">
                                                <div>
                                                    <p className="font-semibold text-brand-text">{item.name}</p>
                                                    <p className="text-sm text-gray-600">₹{item.price}</p>
                                                    {item.description && <p className="text-xs text-gray-500 italic mt-1">{item.description}</p>}
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <button onClick={() => handleEditItem(item, category.name)} className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100">
                                                        <PencilIcon className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => handleDeleteItem(item.id, category.name)} className="text-brand-danger hover:text-red-800 p-2 rounded-full hover:bg-red-100">
                                                        <Trash2Icon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="p-2 bg-gray-50 border-t">
                                         <button onClick={() => handleAddItem(category.name)} className="w-full text-center p-2 text-brand-primary font-semibold hover:bg-brand-accent rounded-md">
                                            + Add Item to {category.name}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                {filteredMenu.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-500 text-lg">{searchTerm ? 'No results found.' : 'Your menu is empty.'}</p>
                    </div>
                )}
            </main>
        </div>
    );
};
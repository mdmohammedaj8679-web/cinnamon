import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { MenuItem, MenuCategory, Order, OrderItem, MenuItemOption } from '../types';
import { ArrowLeftIcon, SearchIcon, PlusIcon, MinusIcon, MessageSquarePlusIcon, ShoppingCartIcon, XIcon } from './ui/Icons';

type TempOrderItem = Omit<OrderItem, 'status' | 'orderItemId' | 'addedBy'>;

// Modal for selecting options (like Veg/Chicken)
const OptionSelectionModal: React.FC<{
    item: MenuItem;
    onSelect: (option: MenuItemOption) => void;
    onCancel: () => void;
}> = ({ item, onSelect, onCancel }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Select an option for {item.name}</h3>
            <div className="space-y-2">
                {item.options?.map(option => (
                    <button key={option.name} onClick={() => onSelect(option)} className="w-full text-left p-3 bg-gray-100 hover:bg-brand-accent rounded-md flex justify-between">
                        <span>{option.name}</span>
                        <span className="font-semibold">₹{option.price.toFixed(2)}</span>
                    </button>
                ))}
            </div>
            <button onClick={onCancel} className="mt-4 w-full py-2 bg-gray-200 rounded-md">Cancel</button>
        </div>
    </div>
);

// Modal for manual price entry
const ManualPriceModal: React.FC<{
    item: MenuItem;
    onConfirm: (price: number) => void;
    onCancel: () => void;
}> = ({ item, onConfirm, onCancel }) => {
    const [price, setPrice] = useState('');
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold mb-2">Enter Price for {item.name}</h3>
                <p className="text-sm mb-4 text-gray-600">{item.description}</p>
                <input
                    type="number"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    className="w-full p-2 border rounded-md text-center text-xl"
                    placeholder="0.00"
                    autoFocus
                />
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                    <button onClick={() => onConfirm(parseFloat(price) || 0)} disabled={!price || parseFloat(price) <= 0} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Add Item</button>
                </div>
            </div>
        </div>
    );
};

// Modal for adding item notes
const NoteInputModal: React.FC<{
    item: TempOrderItem;
    onSave: (note: string) => void;
    onCancel: () => void;
}> = ({ item, onSave, onCancel }) => {
    const [note, setNote] = useState(item.note || '');

    const handleSave = () => {
        onSave(note);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold mb-2">Add Note for {item.name}</h3>
                <p className="text-sm mb-4 text-gray-600">Add a special request for this item.</p>
                <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    className="w-full p-2 border rounded-md h-24"
                    placeholder="e.g., Extra spicy, no onions"
                    autoFocus
                />
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-brand-primary text-white rounded-md">Save Note</button>
                </div>
            </div>
        </div>
    );
};

// Modal for the shopping cart
const CartModal: React.FC<{
    items: TempOrderItem[];
    onUpdateQuantity: (itemId: string, delta: number) => void;
    onEditNote: (item: TempOrderItem) => void;
    onPlaceOrder: () => void;
    onClose: () => void;
    existingOrder: Order | null;
}> = ({ items, onUpdateQuantity, onEditNote, onPlaceOrder, onClose, existingOrder }) => {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-40 p-4" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col" style={{ height: '80vh' }} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold">Current Order</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <XIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </header>
                <div className="flex-grow p-4 overflow-y-auto">
                    {items.length === 0 ? (
                        <p className="text-center text-gray-500 mt-8">Your cart is empty.</p>
                    ) : (
                        <ul className="space-y-4">
                            {items.map(item => (
                                <li key={item.id} className="flex items-start">
                                    <div className="flex-grow">
                                        <p className="font-semibold">{item.name}</p>
                                        <p className="text-sm text-gray-600">₹{item.price.toFixed(2)}</p>
                                        {item.note && <p className="text-xs text-blue-600 italic mt-1">Note: {item.note}</p>}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => onEditNote(item)} className="p-1 rounded-full hover:bg-gray-200 text-gray-500 hover:text-brand-primary">
                                            <MessageSquarePlusIcon className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => onUpdateQuantity(item.id, -1)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"><MinusIcon className="w-4 h-4" /></button>
                                        <span className="font-bold w-6 text-center">{item.quantity}</span>
                                        <button onClick={() => onUpdateQuantity(item.id, 1)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"><PlusIcon className="w-4 h-4" /></button>
                                    </div>
                                    <div className="ml-2 w-20 text-right font-bold">
                                        ₹{(item.price * item.quantity).toFixed(2)}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <footer className="p-4 border-t bg-gray-50 rounded-b-xl flex-shrink-0">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-bold">Total</span>
                        <span className="text-xl font-bold">₹{total.toFixed(2)}</span>
                    </div>
                    <button onClick={onPlaceOrder} disabled={items.length === 0} className="w-full py-3 bg-brand-success text-white font-bold rounded-lg hover:opacity-90 disabled:bg-gray-400">
                        {existingOrder ? 'Add Items to Bill' : 'Generate KOT & Bill'}
                    </button>
                </footer>
            </div>
        </div>
    );
};


export const OrderScreen: React.FC = () => {
    const { tableId, orderId } = useParams<{ tableId: string; orderId?: string }>();
    const { state, dispatch } = useAppContext();
    const { menu, user, orders } = state;
    const navigate = useNavigate();

    const [currentOrderItems, setCurrentOrderItems] = useState<TempOrderItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>(menu[0]?.name || '');

    const [itemForOptions, setItemForOptions] = useState<MenuItem | null>(null);
    const [itemForManualPrice, setItemForManualPrice] = useState<MenuItem | null>(null);
    const [editingNoteItem, setEditingNoteItem] = useState<TempOrderItem | null>(null);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const table = state.tables.find(t => t.id === tableId);
    const existingOrder = orderId ? orders[orderId] : null;

    useEffect(() => {
        setCurrentOrderItems([]);
    }, [orderId]);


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


    const handleAddItem = (item: MenuItem, option?: MenuItemOption, manualPriceValue?: number) => {
        if (item.options && !option) {
            setItemForOptions(item);
            return;
        }
        if (item.manualPrice && !manualPriceValue) {
            setItemForManualPrice(item);
            return;
        }

        const name = option ? `${item.name} (${option.name})` : item.name;
        const price = manualPriceValue ?? option?.price ?? item.price;
        const id = item.id + (option ? `-${option.name}` : '');

        const existingItemIndex = currentOrderItems.findIndex(i => i.id === id);

        if (existingItemIndex > -1) {
            const updatedItems = [...currentOrderItems];
            updatedItems[existingItemIndex].quantity += 1;
            setCurrentOrderItems(updatedItems);
        } else {
            setCurrentOrderItems([
                ...currentOrderItems,
                { id, name, price, quantity: 1, manualPrice: item.manualPrice },
            ]);
        }
        
        setItemForOptions(null);
        setItemForManualPrice(null);
    };

    const updateQuantity = (itemId: string, delta: number) => {
        const updatedItems = currentOrderItems.map(item =>
            item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        ).filter(item => item.quantity > 0);
        setCurrentOrderItems(updatedItems);
    };

    const handleSaveNote = (note: string) => {
        if (!editingNoteItem) return;
        const updatedItems = currentOrderItems.map(item => 
            item.id === editingNoteItem.id ? { ...item, note } : item
        );
        setCurrentOrderItems(updatedItems);
        setEditingNoteItem(null);
    };

    const handlePlaceOrder = () => {
        if (!tableId || !user || currentOrderItems.length === 0) return;

        if (existingOrder) {
            dispatch({
                type: 'ADD_ITEMS_TO_ORDER',
                payload: { orderId: existingOrder.orderId, items: currentOrderItems }
            });
            navigate(`/bill/${existingOrder.orderId}`);
        } else {
            const now = Date.now();
            const date = new Date(now);
            const displayId = `${String(date.getDate()).padStart(2, '0')}${String(date.getMonth() + 1).padStart(2, '0')}-${String(Object.keys(orders).length + 1).padStart(2, '0')}`;
            
            const newOrder: Order = {
                orderId: `order-${now}`,
                displayId,
                tableId,
                createdBy: user.name,
                createdAt: now,
                items: currentOrderItems.map(item => ({
                    ...item,
                    status: 'ordered',
                    orderItemId: `item-${now}-${Math.random()}`,
                    addedBy: user.name,
                })),
                status: 'pending',
                discount: 0,
            };
            dispatch({ type: 'CREATE_ORDER', payload: { tableId, order: newOrder } });
            navigate(`/bill/${newOrder.orderId}`);
        }
    };
    

    return (
        <div className="relative flex flex-col h-screen bg-gray-100 font-sans">
            {itemForOptions && <OptionSelectionModal item={itemForOptions} onSelect={(option) => handleAddItem(itemForOptions, option)} onCancel={() => setItemForOptions(null)} />}
            {itemForManualPrice && <ManualPriceModal item={itemForManualPrice} onConfirm={(price) => handleAddItem(itemForManualPrice, undefined, price)} onCancel={() => setItemForManualPrice(null)} />}
            {editingNoteItem && <NoteInputModal item={editingNoteItem} onSave={handleSaveNote} onCancel={() => setEditingNoteItem(null)} />}
            
            {isCartOpen && (
                <CartModal 
                    items={currentOrderItems}
                    onUpdateQuantity={updateQuantity}
                    onEditNote={setEditingNoteItem}
                    onPlaceOrder={handlePlaceOrder}
                    onClose={() => setIsCartOpen(false)}
                    existingOrder={existingOrder}
                />
            )}
            
            <header className="bg-white shadow-sm p-4 flex items-center flex-shrink-0">
                <button onClick={() => navigate(existingOrder ? `/bill/${existingOrder.orderId}`: '/')} className="p-2 rounded-full hover:bg-gray-200 mr-4">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <div>
                    <h1 className="text-xl font-bold text-brand-text capitalize">{table?.name.replace('-', ' ')}</h1>
                    <p className="text-sm text-gray-500">Taking order for: {user?.name}</p>
                </div>
            </header>
            <div className="p-4">
                <div className="relative">
                     <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                    <input
                        type="text"
                        placeholder="Search menu..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-full bg-white"
                    />
                </div>
            </div>
             <nav className="px-4 pb-2 border-b overflow-x-auto whitespace-nowrap flex-shrink-0">
                {filteredMenu.map(cat => (
                    <button key={cat.name} onClick={() => setActiveCategory(cat.name)} className={`py-2 px-4 rounded-full text-sm font-semibold mr-2 ${activeCategory === cat.name ? 'bg-brand-primary text-white' : 'bg-white hover:bg-gray-200'}`}>
                        {cat.name}
                    </button>
                ))}
             </nav>
            <main className="flex-grow p-4 overflow-y-auto">
                {filteredMenu.filter(c => searchTerm || c.name === activeCategory).map(category => (
                     <div key={category.name} className="mb-6">
                        <h2 className="text-lg font-bold text-brand-text mb-2">{category.name}</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {category.items.map(item => (
                                <button key={item.id} onClick={() => handleAddItem(item)} className="bg-white p-3 rounded-lg shadow text-left hover:shadow-lg hover:scale-105 transition-transform">
                                    <h3 className="font-semibold text-sm">{item.name}</h3>
                                    <p className="text-xs text-gray-500">₹{item.price}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </main>

            {currentOrderItems.length > 0 && (
                <button 
                    onClick={() => setIsCartOpen(true)}
                    className="fixed bottom-6 right-6 bg-brand-primary text-white rounded-full shadow-lg w-16 h-16 flex items-center justify-center transform hover:scale-110 transition-transform z-30"
                    aria-label={`View cart with ${currentOrderItems.length} items`}
                >
                    <ShoppingCartIcon className="w-8 h-8"/>
                    <span className="absolute -top-1 -right-1 bg-brand-danger text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
                        {currentOrderItems.length}
                    </span>
                </button>
            )}
        </div>
    );
};
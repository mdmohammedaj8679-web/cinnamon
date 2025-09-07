

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { MenuItem, OrderItem, Order, MenuCategory } from '../types';
import { ArrowLeftIcon, PlusCircleIcon, MinusCircleIcon, Trash2Icon, SearchIcon, BookOpenIcon } from './ui/Icons';

// A temporary type for items in the cart, with a unique ID for manipulation
interface CartItem extends Omit<OrderItem, 'status'> {
    tempId: number;
}

// Modal for items with options or manual price
const ItemOptionsModal: React.FC<{
    item: MenuItem;
    onAdd: (item: Omit<OrderItem, 'status'>) => void;
    onCancel: () => void;
}> = ({ item, onAdd, onCancel }) => {
    const [selectedOption, setSelectedOption] = useState(item.options?.[0] ?? null);
    const [manualPrice, setManualPrice] = useState('');

    const handleAdd = () => {
        if (item.manualPrice) {
            const price = parseFloat(manualPrice);
            if (!isNaN(price) && price > 0) {
                onAdd({
                    id: item.id,
                    name: item.name,
                    price: price,
                    quantity: 1,
                    manualPrice: true,
                });
            }
        } else if (selectedOption) {
            onAdd({
                id: item.id,
                name: `${item.name} (${selectedOption.name})`,
                price: selectedOption.price,
                quantity: 1,
            });
        }
    };
    
    const canAdd = item.manualPrice ? (parseFloat(manualPrice) > 0) : !!selectedOption;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold mb-4">{item.name}</h3>
                {item.manualPrice ? (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Enter Price</label>
                        <input
                            type="number"
                            value={manualPrice}
                            onChange={(e) => setManualPrice(e.target.value)}
                            className="w-full p-2 border rounded-md"
                            autoFocus
                        />
                         <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                    </div>
                ) : item.options && (
                    <div className="space-y-2">
                        {item.options.map(opt => (
                            <label key={opt.name} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
                                <input
                                    type="radio"
                                    name="option"
                                    checked={selectedOption?.name === opt.name}
                                    onChange={() => setSelectedOption(opt)}
                                    className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                                />
                                <span className="flex-1">{opt.name}</span>
                                <span className="font-semibold">₹{opt.price.toFixed(2)}</span>
                            </label>
                        ))}
                    </div>
                )}
                <div className="flex justify-end space-x-2 mt-6">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                    <button onClick={handleAdd} disabled={!canAdd} className="px-4 py-2 bg-brand-primary text-white rounded-md disabled:bg-gray-400">Add to Order</button>
                </div>
            </div>
        </div>
    );
};

export const OrderScreen: React.FC = () => {
    const { tableId, orderId } = useParams<{ tableId: string; orderId?: string }>();
    const { state, dispatch } = useAppContext();
    const { menu, user, orders } = state;
    const navigate = useNavigate();

    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState(menu[0]?.name || '');
    const [itemForOptions, setItemForOptions] = useState<MenuItem | null>(null);

    const existingOrder = orderId ? orders[orderId] : null;

    const handleAddItem = (item: MenuItem) => {
        if (item.options?.length || item.manualPrice) {
            setItemForOptions(item);
            return;
        }

        const existingCartItem = cart.find(cartItem => cartItem.id === item.id && !cartItem.note);
        if (existingCartItem) {
            handleUpdateQuantity(existingCartItem.tempId, existingCartItem.quantity + 1);
        } else {
            setCart(prev => [...prev, {
                tempId: Date.now(),
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: 1,
            }]);
        }
    };
    
    const handleAddFromModal = (item: Omit<OrderItem, 'status'>) => {
         setCart(prev => [...prev, { ...item, tempId: Date.now() }]);
         setItemForOptions(null);
    };

    const handleUpdateQuantity = (tempId: number, newQuantity: number) => {
        if (newQuantity <= 0) {
            setCart(prev => prev.filter(item => item.tempId !== tempId));
        } else {
            setCart(prev => prev.map(item => item.tempId === tempId ? { ...item, quantity: newQuantity } : item));
        }
    };
    
    const handleRemoveItem = (tempId: number) => {
        setCart(prev => prev.filter(item => item.tempId !== tempId));
    };

    const cartTotal = useMemo(() => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }, [cart]);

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
    
    useEffect(() => {
        if(filteredMenu.length > 0 && !filteredMenu.find(c => c.name === activeCategory)) {
            setActiveCategory(filteredMenu[0].name);
        } else if (filteredMenu.length === 0) {
            setActiveCategory('');
        }
    }, [filteredMenu, activeCategory]);

    const itemsForCurrentCategory = useMemo(() => {
        return filteredMenu.find(c => c.name === activeCategory)?.items || [];
    }, [filteredMenu, activeCategory]);

    const handlePlaceOrder = () => {
        if (cart.length === 0) return;
        
        const newItems = cart.map(({ tempId, ...item }) => item);

        if (existingOrder) {
            dispatch({ type: 'ADD_ITEMS_TO_ORDER', payload: { orderId: existingOrder.orderId, items: newItems }});
            navigate(`/bill/${existingOrder.orderId}`);
        } else {
            const now = Date.now();
            // FIX: Cast Object.values(orders) to Order[] to resolve type error on `o.createdAt`.
            const orderCountToday = (Object.values(orders) as Order[]).filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString()).length;
            
            const newOrder: Order = {
                orderId: `${tableId}-${now}`,
                displayId: `${new Date().getDate().toString().padStart(2, '0')}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${orderCountToday + 1}`,
                tableId: tableId!,
                createdBy: user!.name,
                createdAt: now,
                items: newItems.map(item => ({...item, status: 'ordered'})),
                status: 'pending',
                discount: 0,
            };
            dispatch({ type: 'CREATE_ORDER', payload: { tableId: tableId!, order: newOrder } });
            navigate(`/bill/${newOrder.orderId}`);
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            {itemForOptions && <ItemOptionsModal item={itemForOptions} onAdd={handleAddFromModal} onCancel={() => setItemForOptions(null)} />}
            
            {/* Left: Menu */}
            <div className="w-3/5 flex flex-col">
                <header className="bg-white shadow-sm p-4 flex items-center justify-between">
                    <div className="flex items-center">
                        <button onClick={() => navigate(existingOrder ? `/bill/${existingOrder.orderId}` : '/')} className="p-2 rounded-full hover:bg-gray-200">
                             <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                        </button>
                        <div className="ml-4">
                            <h1 className="text-xl font-bold capitalize">{tableId?.replace('-', ' ')}</h1>
                            <p className="text-sm text-gray-500">{existingOrder ? `Adding to Order #${existingOrder.displayId}` : 'New Order'}</p>
                        </div>
                    </div>
                     <div className="relative w-1/2">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search menu..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 border rounded-full bg-gray-100 focus:bg-white"
                        />
                    </div>
                </header>
                
                <div className="flex flex-grow overflow-hidden">
                    {/* Category List */}
                    <nav className="w-1/4 bg-white border-r overflow-y-auto">
                         {filteredMenu.map(category => (
                            <button
                                key={category.name}
                                onClick={() => setActiveCategory(category.name)}
                                className={`w-full text-left p-4 text-sm font-semibold transition ${activeCategory === category.name ? 'bg-brand-accent text-brand-primary border-r-4 border-brand-primary' : 'hover:bg-gray-100'}`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </nav>
                    
                    {/* Menu Item Grid */}
                    <main className="w-3/4 p-4 overflow-y-auto">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {itemsForCurrentCategory.map(item => (
                                <button key={item.id} onClick={() => handleAddItem(item)} className="bg-white rounded-lg shadow p-3 text-center hover:shadow-lg hover:border-brand-primary border-2 border-transparent transition-all transform hover:-translate-y-1">
                                    <p className="font-bold text-sm text-brand-text">{item.name}</p>
                                    <p className="text-xs text-brand-secondary">₹{item.price > 0 ? item.price.toFixed(2) : 'Custom'}</p>
                                </button>
                            ))}
                        </div>
                    </main>
                </div>
            </div>

            {/* Right: Cart */}
            <div className="w-2/5 bg-white border-l flex flex-col">
                <div className="p-4 border-b">
                     <h2 className="text-2xl font-bold">Current Order</h2>
                </div>
                <div className="flex-grow p-4 overflow-y-auto">
                    {cart.length > 0 ? (
                        <div className="space-y-3">
                        {cart.map(item => (
                            <div key={item.tempId} className="bg-gray-50 p-3 rounded-lg flex items-center">
                                <div className="flex-grow">
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-sm text-gray-600">₹{item.price.toFixed(2)}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => handleUpdateQuantity(item.tempId, item.quantity - 1)}><MinusCircleIcon className="w-6 h-6 text-red-500" /></button>
                                    <span className="font-bold text-lg w-8 text-center">{item.quantity}</span>
                                    <button onClick={() => handleUpdateQuantity(item.tempId, item.quantity + 1)}><PlusCircleIcon className="w-6 h-6 text-green-500" /></button>
                                </div>
                                <div className="ml-4 font-bold w-20 text-right">
                                    ₹{(item.price * item.quantity).toFixed(2)}
                                </div>
                                <button onClick={() => handleRemoveItem(item.tempId)} className="ml-2 text-gray-400 hover:text-red-600"><Trash2Icon className="w-5 h-5" /></button>
                            </div>
                        ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 text-gray-500">
                             <BookOpenIcon className="w-16 h-16 mx-auto text-gray-300" />
                            <p className="mt-4">Your order is empty.</p>
                            <p>Select items from the menu to get started.</p>
                        </div>
                    )}
                </div>
                {cart.length > 0 && (
                    <div className="p-4 border-t bg-white">
                        <div className="flex justify-between items-center text-2xl font-bold mb-4">
                            <span>Total</span>
                            <span>₹{cartTotal.toFixed(2)}</span>
                        </div>
                        <button onClick={handlePlaceOrder} className="w-full py-4 bg-brand-success text-white font-bold text-xl rounded-lg hover:opacity-90">
                            {existingOrder ? 'Update Order' : 'Place Order'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
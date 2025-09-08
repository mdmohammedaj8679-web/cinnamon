import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { OrderItem } from '../types';
import { ArrowLeftIcon, PlusIcon, Trash2Icon, PrinterIcon, DollarSignIcon } from './ui/Icons';

// Small modal components
const VoidItemModal: React.FC<{ item: OrderItem; onConfirm: (reason: string) => void; onCancel: () => void }> = ({ item, onConfirm, onCancel }) => {
    const [reason, setReason] = useState('');
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold mb-2">Void Item: {item.name}</h3>
                <p className="text-sm mb-4">Please provide a reason for voiding this item.</p>
                <input
                    type="text"
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    className="w-full p-2 border rounded-md"
                    placeholder="e.g., Customer cancelled, wrong item"
                    autoFocus
                />
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                    <button onClick={() => onConfirm(reason)} disabled={!reason.trim()} className="px-4 py-2 bg-brand-danger text-white rounded-md disabled:bg-gray-400">Void Item</button>
                </div>
            </div>
        </div>
    );
};

const PaymentModal: React.FC<{ total: number; onConfirm: (method: 'cash' | 'online') => void; onCancel: () => void }> = ({ total, onConfirm, onCancel }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm text-center">
                <h3 className="text-xl font-bold mb-2">Process Payment</h3>
                <p className="text-3xl font-bold text-brand-primary mb-6">₹{total.toFixed(2)}</p>
                <div className="flex justify-around space-x-4">
                    <button onClick={() => onConfirm('cash')} className="flex-1 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600">Cash</button>
                    <button onClick={() => onConfirm('online')} className="flex-1 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600">Online</button>
                </div>
                 <button onClick={onCancel} className="mt-4 w-full py-2 bg-gray-200 rounded-md">Cancel</button>
            </div>
        </div>
    );
};

const DiscountModal: React.FC<{ currentDiscount: number; onConfirm: (discount: number) => void; onCancel: () => void }> = ({ currentDiscount, onConfirm, onCancel }) => {
    const [discount, setDiscount] = useState(currentDiscount.toString());
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                 <h3 className="text-lg font-bold mb-2">Apply Discount</h3>
                 <p className="text-sm mb-4">Enter discount percentage.</p>
                 <input
                    type="number"
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                    className="w-full p-2 border rounded-md text-center text-xl"
                    placeholder="0"
                    autoFocus
                    min="0"
                    max="100"
                />
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                    <button onClick={() => onConfirm(parseFloat(discount) || 0)} className="px-4 py-2 bg-brand-primary text-white rounded-md">Apply</button>
                </div>
            </div>
        </div>
    );
};

export const BillScreen: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const { state: { orders, user } } = useAppContext();
    const dispatch = useAppContext().dispatch;
    const navigate = useNavigate();

    const order = orderId ? orders[orderId] : null;

    const [view, setView] = useState<'bill' | 'kot'>('bill');
    const [voidingItem, setVoidingItem] = useState<OrderItem | null>(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showDiscountModal, setShowDiscountModal] = useState(false);

    const handlePrint = () => {
      if (order) {
        // We use /#/ because the app is using HashRouter
        window.open(`/#/print/${order.orderId}`, '_blank');
      }
    };
    
    const { subTotal, discountAmount, tax, grandTotal } = useMemo(() => {
        if (!order) return { subTotal: 0, discountAmount: 0, tax: 0, grandTotal: 0 };
        const subTotal = order.items.reduce((acc, item) => (item.status === 'ordered' ? acc + item.price * item.quantity : acc), 0);
        const discountAmount = subTotal * (order.discount / 100);
        const totalAfterDiscount = subTotal - discountAmount;
        const tax = totalAfterDiscount * 0.05;
        const grandTotal = totalAfterDiscount + tax;
        return { subTotal, discountAmount, tax, grandTotal };
    }, [order]);

    if (!order) {
        return <div className="p-8 text-center text-red-500">Order not found!</div>;
    }

    const isBillSettled = order.status === 'paid' || order.status === 'voided';

    const handleVoidItem = (reason: string) => {
        if (voidingItem) {
            dispatch({ type: 'VOID_ITEM', payload: { orderId: order.orderId, orderItemId: voidingItem.orderItemId, reason } });
        }
        setVoidingItem(null);
    };
    
    const handlePayment = (method: 'cash' | 'online') => {
        dispatch({ type: 'PROCESS_PAYMENT', payload: { orderId: order.orderId, method } });
        setShowPaymentModal(false);
        navigate('/'); // Navigate to dashboard after payment
    };
    
    const handleApplyDiscount = (discount: number) => {
        dispatch({ type: 'APPLY_DISCOUNT', payload: { orderId: order.orderId, discount } });
        setShowDiscountModal(false);
    }
    
    const handleAddMoreItems = () => {
        navigate(`/order/${order.tableId}/${order.orderId}`);
    };

    return (
        <div className="flex flex-col h-screen bg-gray-100">
            {voidingItem && <VoidItemModal item={voidingItem} onConfirm={handleVoidItem} onCancel={() => setVoidingItem(null)} />}
            {showPaymentModal && <PaymentModal total={grandTotal} onConfirm={handlePayment} onCancel={() => setShowPaymentModal(false)} />}
            {showDiscountModal && <DiscountModal currentDiscount={order.discount} onConfirm={handleApplyDiscount} onCancel={() => setShowDiscountModal(false)} />}
            
            {/* Main content area (scrollable) */}
            <div className="flex-grow flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm p-4 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center">
                        <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-gray-200">
                            <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                        </button>
                        <div className="ml-4">
                            <h1 className="text-xl font-bold text-brand-text">Cinnamon Resto</h1>
                            <p className="text-md capitalize text-gray-600">{order.tableId.replace('-', ' ')} - Bill #{order.displayId}</p>
                            <p className="text-sm text-gray-500">Waiter: {order.createdBy} | Date: {new Date(order.createdAt).toLocaleString()}</p>
                        </div>
                    </div>
                     <div className="flex items-center space-x-2">
                        {!isBillSettled && (
                             <button onClick={handleAddMoreItems} className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                                <PlusIcon className="w-5 h-5" />
                                <span>Add Items</span>
                            </button>
                        )}
                        <button onClick={handlePrint} className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">
                            <PrinterIcon className="w-5 h-5" />
                            <span>Print</span>
                        </button>
                     </div>
                </header>

                <div className="p-2 bg-gray-200 flex-shrink-0">
                    <div className="flex justify-center rounded-lg bg-gray-300 p-1">
                        <button onClick={() => setView('bill')} className={`flex-1 py-2 font-semibold rounded-md ${view === 'bill' ? 'bg-white shadow' : ''}`}>Bill View</button>
                        <button onClick={() => setView('kot')} className={`flex-1 py-2 font-semibold rounded-md ${view === 'kot' ? 'bg-white shadow' : ''}`}>KOT View</button>
                    </div>
                </div>

                <main className="flex-grow p-4 overflow-y-auto">
                    {view === 'bill' ? (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b">
                                    <th className="p-2">Item</th>
                                    <th className="p-2 text-center">Qty</th>
                                    <th className="p-2 text-right">Price</th>
                                    <th className="p-2 text-right">Total</th>
                                    <th className="p-2 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item) => (
                                    <tr key={item.orderItemId} className={`border-b ${item.status === 'voided' ? 'bg-red-100 text-gray-500 line-through' : ''}`}>
                                        <td className="p-2">
                                            {item.name}
                                            {item.addedBy !== order.createdBy && (
                                                <p className="text-xs text-gray-500 italic">Added by: {item.addedBy}</p>
                                            )}
                                            {item.note && <p className="text-xs text-blue-600 italic">Note: {item.note}</p>}
                                        </td>
                                        <td className="p-2 text-center">{item.quantity}</td>
                                        <td className="p-2 text-right">₹{item.price.toFixed(2)}</td>
                                        <td className="p-2 text-right">₹{(item.price * item.quantity).toFixed(2)}</td>
                                        <td className="p-2 text-center">
                                            {item.status === 'ordered' && !isBillSettled && (
                                                <button onClick={() => setVoidingItem(item)} className="text-red-500 hover:text-red-700">
                                                    <Trash2Icon className="w-5 h-5" />
                                                </button>
                                            )}
                                             {item.status === 'voided' && <span className="text-xs text-red-600">Voided</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                         <div className="bg-white p-4 rounded-lg shadow-lg max-w-md mx-auto font-mono text-brand-text">
                            <div className="text-center mb-2">
                                <h2 className="text-xl font-bold">KITCHEN ORDER TICKET</h2>
                                <p className="text-lg font-semibold capitalize">{order.tableId.replace('-', ' ')}</p>
                            </div>
                            <div className="flex justify-between text-xs mb-2">
                                <span>Order ID: {order.displayId}</span>
                                <span>Waiter: {order.createdBy}</span>
                            </div>
                            <div className="text-xs text-center mb-2">
                                <span>{new Date(order.createdAt).toLocaleString()}</span>
                            </div>
                            <hr className="border-dashed border-black my-2" />
                            <div className="space-y-2">
                                {order.items.filter(item => item.status === 'ordered').map((item, index) => (
                                    <div key={`${item.orderItemId}-${index}`}>
                                        <div className="flex items-start text-base">
                                            <span className="font-bold w-8">{item.quantity}x</span>
                                            <span className="flex-1 font-semibold">{item.name}</span>
                                        </div>
                                        {item.addedBy !== order.createdBy && (
                                            <p className="pl-8 text-sm text-gray-500 italic">--&gt; Added by: {item.addedBy}</p>
                                        )}
                                        {item.note && (
                                            <p className="pl-8 text-sm text-blue-600 italic">--&gt; {item.note}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <hr className="border-dashed border-black mt-4" />
                        </div>
                    )}
                </main>
            </div>

            {/* Bottom summary bar */}
            <div className="w-full bg-white border-t p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] flex-shrink-0">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    {/* Summary Details */}
                    <div className="flex flex-wrap items-center gap-x-4 md:gap-x-6">
                        <div>
                            <span className="text-xs text-gray-500 block">Subtotal</span>
                            <span className="font-semibold text-base">₹{subTotal.toFixed(2)}</span>
                        </div>
                        <div className="border-l pl-4 md:pl-6">
                            <button onClick={() => !isBillSettled && setShowDiscountModal(true)} className="text-xs text-blue-600 hover:underline disabled:text-gray-500 disabled:no-underline" disabled={isBillSettled}>Discount ({order.discount}%)</button>
                            <p className="font-semibold text-base text-red-600">- ₹{discountAmount.toFixed(2)}</p>
                        </div>
                        <div className="border-l pl-4 md:pl-6">
                            <span className="text-xs text-gray-500 block">Tax (5%)</span>
                            <span className="font-semibold text-base">₹{tax.toFixed(2)}</span>
                        </div>
                        <div className="border-l pl-4 md:pl-6">
                            <span className="text-sm text-gray-500 block">Grand Total</span>
                            <span className="font-bold text-xl md:text-3xl text-brand-primary">₹{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>
                    {/* Actions */}
                    <div className="flex-shrink-0 ml-4">
                        {isBillSettled ? (
                            <div className="text-center p-2 rounded-lg bg-gray-200">
                                <h3 className="text-lg font-bold capitalize text-brand-text">Bill {order.status}</h3>
                                {order.status === 'paid' && <p className="text-xs">Paid via {order.paymentMethod}</p>}
                                {order.closedAt && <p className="text-xs">Closed: {new Date(order.closedAt).toLocaleTimeString()}</p>}
                            </div>
                        ) : (
                            <button onClick={() => setShowPaymentModal(true)} className="py-3 px-6 bg-brand-success text-white font-bold text-lg rounded-lg hover:opacity-90 flex items-center justify-center">
                                <DollarSignIcon className="inline w-6 h-6 mr-2" />
                                <span>Settle Bill</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
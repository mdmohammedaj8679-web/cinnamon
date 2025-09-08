import React, { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export const PrintableBill: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const { state: { orders } } = useAppContext();
    
    const order = orderId ? orders[orderId] : null;

    useEffect(() => {
        if (order) {
            const timer = setTimeout(() => {
                window.print();
                window.onafterprint = () => window.close();
            }, 250); // Small delay to ensure content is rendered
            return () => clearTimeout(timer);
        }
    }, [order]);

    const { subTotal, discountAmount, tax, grandTotal } = useMemo(() => {
        if (!order) return { subTotal: 0, discountAmount: 0, tax: 0, grandTotal: 0 };
        const subTotal = order.items.reduce((acc, item) => (item.status === 'ordered' ? acc + item.price * item.quantity : acc), 0);
        const discountAmount = subTotal * (order.discount / 100);
        const totalAfterDiscount = subTotal - discountAmount;
        const tax = totalAfterDiscount * 0.05; // Assuming 5% tax
        const grandTotal = totalAfterDiscount + tax;
        return { subTotal, discountAmount, tax, grandTotal };
    }, [order]);

    if (!order) {
        return <div className="p-8 font-mono text-center">Order not found...</div>;
    }
    
    const isVoid = order.status === 'voided';

    return (
        <div className="p-2 bg-white text-black text-sm font-mono w-[300px] mx-auto my-4">
            <div className="text-center mb-4">
                <h1 className="text-lg font-bold">Cinnamon Resto</h1>
                <p>Agonda Beach, Goa</p>
                <p>+91 12345 67890</p>
            </div>
            
            {isVoid && (
                <div className="text-center border-y-2 border-black my-2 py-1">
                    <h2 className="text-2xl font-bold">BILL VOIDED</h2>
                    <p className="text-xs">Reason: {order.voidReason}</p>
                </div>
            )}

            <div className="mb-2">
                <p>Bill No: {order.displayId}</p>
                <p>Table: <span className="capitalize">{order.tableId.replace('-', ' ')}</span></p>
                <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                <p>Waiter: {order.createdBy}</p>
            </div>

            <table className="w-full text-left">
                <thead>
                    <tr className="border-t border-b border-dashed">
                        <th className="py-1">Item</th>
                        <th className="py-1 text-center">Qty</th>
                        <th className="py-1 text-right">Price</th>
                        <th className="py-1 text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((item) => (
                        <React.Fragment key={item.orderItemId}>
                            <tr className={item.status === 'voided' ? 'line-through text-gray-500' : ''}>
                               <td className="py-1 pr-1">{item.name}</td>
                               <td className="py-1 text-center">{item.quantity}</td>
                               <td className="py-1 text-right">{item.price.toFixed(2)}</td>
                               <td className="py-1 text-right">{(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                            {item.addedBy !== order.createdBy && (
                                <tr className="text-gray-600"><td colSpan={4} className="pl-2 text-xs italic">↳ Added by: {item.addedBy}</td></tr>
                            )}
                            {item.note && (
                                <tr className="text-gray-600"><td colSpan={4} className="pl-2 text-xs italic">↳ Note: {item.note}</td></tr>
                            )}
                        </React.Fragment>
                    ))}
                </tbody>
            </table>

            <div className="mt-2 pt-2 border-t border-dashed">
                <div className="flex justify-between"><span>Subtotal:</span><span>{subTotal.toFixed(2)}</span></div>
                {order.discount > 0 && (
                    <div className="flex justify-between"><span>Discount ({order.discount}%):</span><span>- {discountAmount.toFixed(2)}</span></div>
                )}
                 <div className="flex justify-between"><span>Tax (5%):</span><span>{tax.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-lg border-t border-black mt-1 pt-1"><span>Grand Total:</span><span>₹{grandTotal.toFixed(2)}</span></div>
            </div>

            {order.status === 'paid' && (
                <div className="text-center mt-2 pt-1 border-t border-dashed">
                    <p className="font-bold text-lg">PAID</p>
                    <p className="text-xs capitalize">({order.paymentMethod} Payment)</p>
                </div>
            )}

            <div className="text-center mt-4 text-xs">
                <p>Thank you for visiting!</p>
                <p>Have a great day!</p>
            </div>
        </div>
    );
};
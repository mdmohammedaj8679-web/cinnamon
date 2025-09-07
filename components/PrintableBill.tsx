import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Order, OrderItem } from '../types';

const calculateTotals = (items: OrderItem[], discount: number) => {
    const subTotal = items.reduce((acc, item) => {
        if (item.status === 'ordered') {
            return acc + item.price * item.quantity;
        }
        return acc;
    }, 0);
    const discountAmount = subTotal * (discount / 100);
    const totalAfterDiscount = subTotal - discountAmount;
    // Split the 5% tax for the receipt display
    const cgst = totalAfterDiscount * 0.025;
    const sgst = totalAfterDiscount * 0.025;
    const grandTotal = totalAfterDiscount + cgst + sgst;

    return { subTotal, discountAmount, cgst, sgst, grandTotal };
};

export const PrintableBill: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const { state: { orders } } = useAppContext();
    const order = orderId ? orders[orderId] : null;

    useEffect(() => {
        if (order) {
            // Use a short timeout to ensure content is rendered before printing
            const timer = setTimeout(() => {
                window.print();
                // Set a handler to close the window after the print dialog is closed
                window.onafterprint = () => window.close();
            }, 250);
            return () => clearTimeout(timer);
        }
    }, [order]);
    
    if (!order) {
        return <div className="p-8 font-sans text-center">Loading bill...</div>;
    }
    
    const { subTotal, discountAmount, cgst, sgst, grandTotal } = calculateTotals(order.items, order.discount);
    const orderedItems = order.items.filter(item => item.status === 'ordered');
    
    const date = new Date(order.createdAt);
    const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    return (
        <div className="p-2 bg-white text-black text-xs font-mono w-[300px] mx-auto my-4">
            <div className="text-center mb-2">
                <h1 className="text-base font-bold">Cinnamon Agonda</h1>
                <p>Beach, Agonda, Canacona, Goa 403702</p>
                <p className="border-y border-dashed border-black my-1 py-1 text-sm">RECEIPT</p>
            </div>

            <div className="grid grid-cols-2 text-left text-[11px]">
                <span>Invoice No: {order.displayId}</span>
                <span className="text-right">Date: {date.toLocaleDateString('en-GB')}</span>
                <span className="capitalize">Table: {order.tableId.replace('-', ' ')}</span>
                <span className="text-right">Waiter: {order.createdBy}</span>
            </div>
            
            <hr className="border-dashed border-black my-2" />

            <table className="w-full text-[11px]">
                <thead>
                    <tr className="border-b border-black">
                        <th className="text-left font-semibold pb-1">Item</th>
                        <th className="text-center font-semibold pb-1">Price</th>
                        <th className="text-center font-semibold pb-1">Qty</th>
                        <th className="text-right font-semibold pb-1">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {orderedItems.map((item, index) => (
                        <tr key={`${item.id}-${index}`} className="align-top">
                            <td className="py-1">{item.name}</td>
                            <td className="text-center py-1">{item.price.toFixed(2)}</td>
                            <td className="text-center py-1">{item.quantity}</td>
                            <td className="text-right py-1">{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            <hr className="border-dashed border-black my-2" />

            <div className="mt-2 space-y-1 text-xs">
                 <div className="flex justify-between">
                    <span>Sub-Total:</span>
                    <span>₹{subTotal.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                    <div className="flex justify-between">
                        <span>Discount ({order.discount}%):</span>
                        <span>- {discountAmount.toFixed(2)}</span>
                    </div>
                )}
                 <div className="flex justify-between">
                    <span>CGST (2.5%):</span>
                    <span>₹{cgst.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between">
                    <span>SGST (2.5%):</span>
                    <span>₹{sgst.toFixed(2)}</span>
                </div>
                <hr className="border-dashed border-black my-1" />
                <div className="flex justify-between">
                    <span>Mode: {order.paymentMethod ? order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1) : 'N/A'}</span>
                    <span className="font-bold text-sm">Total: ₹{grandTotal.toFixed(2)}</span>
                </div>
                 <hr className="border-dashed border-black my-1" />
            </div>
            
            <div className="text-center mt-4">
                <p>**THANK YOU, VISIT AGAIN!**</p>
                <p>Time: {time}</p>
            </div>
        </div>
    );
};
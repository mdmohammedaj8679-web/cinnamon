import React, { useEffect, useState } from 'react';
import { Order, Expense } from '../../types';

interface ReportData {
    orders: Order[];
    expenses: Expense[];
    dayStartDate: number | null;
    dayEndDate: number;
}

const calculateTotal = (order: Order) => {
    const subTotal = order.items.reduce((acc, item) => (item.status === 'ordered' ? acc + item.price * item.quantity : acc), 0);
    const discountAmount = subTotal * (order.discount / 100);
    const totalAfterDiscount = subTotal - discountAmount;
    const tax = totalAfterDiscount * 0.05;
    return totalAfterDiscount + tax;
};


export const PrintableDayEndReport: React.FC = () => {
    const [reportData, setReportData] = useState<ReportData | null>(null);

    useEffect(() => {
        const storedData = localStorage.getItem('dayReportData');
        if (storedData) {
            const data = JSON.parse(storedData) as ReportData;
            setReportData(data);
            localStorage.removeItem('dayReportData'); // Clean up after reading
            
            const timer = setTimeout(() => {
                window.print();
                window.onafterprint = () => window.close();
            }, 250);
            return () => clearTimeout(timer);
        }
    }, []);

    if (!reportData) {
        return <div className="p-8 font-sans text-center">Loading report...</div>;
    }
    
    const { orders, expenses, dayStartDate, dayEndDate } = reportData;
    const paidOrders = orders.filter(o => o.status === 'paid');
    const totalSales = paidOrders.reduce((sum, order) => sum + calculateTotal(order), 0);
    const cashSales = paidOrders.filter(o => o.paymentMethod === 'cash').reduce((sum, order) => sum + calculateTotal(order), 0);
    const onlineSales = paidOrders.filter(o => o.paymentMethod === 'online').reduce((sum, order) => sum + calculateTotal(order), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const cashInHand = cashSales - totalExpenses;

    return (
        <div className="p-4 bg-white text-black text-sm font-sans w-[8.5in] mx-auto my-4">
            <div className="text-center mb-4 border-b pb-4">
                <h1 className="text-2xl font-bold">Cinnamon Agonda</h1>
                <h2 className="text-xl font-semibold">Day End Business Report</h2>
            </div>

            <div className="grid grid-cols-2 text-left mb-4">
                <span>Report Generated: {new Date().toLocaleString()}</span>
                {dayStartDate && <span className="text-right">Day Started: {new Date(dayStartDate).toLocaleString()}</span>}
                <span className="col-span-2 text-right">Day Ended: {new Date(dayEndDate).toLocaleString()}</span>
            </div>

            <div className="bg-gray-100 p-4 rounded-lg mb-4">
                <h3 className="text-lg font-bold mb-2">Financial Summary</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                    <span>Total Sales:</span> <span className="font-bold text-right">₹{totalSales.toFixed(2)}</span>
                    <span className="pl-4">- Cash Sales:</span> <span className="font-semibold text-right">₹{cashSales.toFixed(2)}</span>
                    <span className="pl-4">- Online Sales:</span> <span className="font-semibold text-right">₹{onlineSales.toFixed(2)}</span>
                    <span>Total Expenses:</span> <span className="font-bold text-right text-red-600">- ₹{totalExpenses.toFixed(2)}</span>
                    <span className="font-bold text-lg border-t pt-2">Net Cash In Hand:</span> <span className="font-bold text-lg border-t pt-2 text-right">₹{cashInHand.toFixed(2)}</span>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
                <div>
                    <h3 className="text-lg font-bold mb-2 border-b">Paid Orders ({paidOrders.length})</h3>
                    <table className="w-full text-xs">
                        <thead><tr><th className="text-left py-1">ID</th><th className="text-left py-1">Method</th><th className="text-right py-1">Amount</th></tr></thead>
                        <tbody>
                            {paidOrders.map(o => (
                                <tr key={o.orderId} className="border-t"><td className="py-1">{o.displayId}</td><td className="py-1 capitalize">{o.paymentMethod}</td><td className="py-1 text-right font-semibold">₹{calculateTotal(o).toFixed(2)}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <div>
                    <h3 className="text-lg font-bold mb-2 border-b">Expenses ({expenses.length})</h3>
                    <table className="w-full text-xs">
                         <thead><tr><th className="text-left py-1">Category/Item</th><th className="text-right py-1">Amount</th></tr></thead>
                        <tbody>
                            {expenses.map(e => (
                                <tr key={e.id} className="border-t"><td className="py-1">{e.category}{e.itemName ? ` (${e.itemName})` : ''}</td><td className="py-1 text-right font-semibold">₹{e.amount.toFixed(2)}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
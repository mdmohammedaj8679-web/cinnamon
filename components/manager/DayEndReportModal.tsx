import React from 'react';
import { Order, Expense } from '../../types';
import { PrinterIcon } from '../ui/Icons';

interface DayEndReportModalProps {
    orders: Order[];
    expenses: Expense[];
    dayStartDate: number | null;
    onClose: () => void;
    onFinalize: () => void;
}

const calculateTotal = (order: Order) => {
    const subTotal = order.items.reduce((acc, item) => (item.status === 'ordered' ? acc + item.price * item.quantity : acc), 0);
    const discountAmount = subTotal * (order.discount / 100);
    const totalAfterDiscount = subTotal - discountAmount;
    const tax = totalAfterDiscount * 0.05;
    return totalAfterDiscount + tax;
};

export const DayEndReportModal: React.FC<DayEndReportModalProps> = ({ orders, expenses, dayStartDate, onClose, onFinalize }) => {

    const handlePrint = () => {
        const reportData = {
            orders,
            expenses,
            dayStartDate,
            dayEndDate: Date.now()
        };
        localStorage.setItem('dayReportData', JSON.stringify(reportData));
        window.open('/#/print-day-report', '_blank');
    };

    const paidOrders = orders.filter(o => o.status === 'paid');
    const totalSales = paidOrders.reduce((sum, order) => sum + calculateTotal(order), 0);
    const cashSales = paidOrders.filter(o => o.paymentMethod === 'cash').reduce((sum, order) => sum + calculateTotal(order), 0);
    const onlineSales = paidOrders.filter(o => o.paymentMethod === 'online').reduce((sum, order) => sum + calculateTotal(order), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const cashInHand = cashSales - totalExpenses;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl flex flex-col" style={{maxHeight: '90vh'}}>
                <div className="p-6 border-b text-center">
                    <h3 className="text-2xl font-bold text-brand-text">Day End Report</h3>
                    {dayStartDate && <p className="text-sm text-gray-500">For business day started: {new Date(dayStartDate).toLocaleString()}</p>}
                </div>

                <div className="p-6 flex-grow overflow-y-auto space-y-6">
                    {/* Summary Section */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-bold text-lg mb-2">Financial Summary</h4>
                        <div className="space-y-2">
                             <div className="flex justify-between p-2 bg-gray-100 rounded"><span>Total Sales:</span><span className="font-bold">₹{totalSales.toFixed(2)}</span></div>
                             <div className="pl-4"><div className="flex justify-between text-sm"><span> - Cash Sales:</span><span className="font-semibold">₹{cashSales.toFixed(2)}</span></div><div className="flex justify-between text-sm"><span> - Online Sales:</span><span className="font-semibold">₹{onlineSales.toFixed(2)}</span></div></div>
                             <div className="flex justify-between p-2 bg-gray-100 rounded"><span>Total Expenses:</span><span className="font-bold text-red-600">- ₹{totalExpenses.toFixed(2)}</span></div>
                             <div className="flex justify-between p-2 bg-blue-100 rounded text-xl"><span className="font-bold">Net Cash In Hand:</span><span className="font-bold">₹{cashInHand.toFixed(2)}</span></div>
                        </div>
                    </div>
                    
                    {/* Paid Orders List */}
                    <div>
                        <h4 className="font-bold text-lg mb-2">Paid Orders ({paidOrders.length})</h4>
                        <div className="border rounded-lg max-h-48 overflow-y-auto">
                           <table className="w-full text-sm">
                                <thead className="bg-gray-100 sticky top-0"><tr><th className="p-2 text-left">ID</th><th className="p-2 text-left">Method</th><th className="p-2 text-right">Amount</th></tr></thead>
                                <tbody>{paidOrders.map(o => <tr key={o.orderId} className="border-b"><td className="p-2">{o.displayId}</td><td className="p-2 capitalize">{o.paymentMethod}</td><td className="p-2 text-right font-semibold">₹{calculateTotal(o).toFixed(2)}</td></tr>)}</tbody>
                           </table>
                        </div>
                    </div>

                    {/* Expenses List */}
                    <div>
                        <h4 className="font-bold text-lg mb-2">Expenses ({expenses.length})</h4>
                         <div className="border rounded-lg max-h-48 overflow-y-auto">
                           <table className="w-full text-sm">
                                <thead className="bg-gray-100 sticky top-0"><tr><th className="p-2 text-left">Category</th><th className="p-2 text-right">Amount</th></tr></thead>
                                <tbody>{expenses.map(e => <tr key={e.id} className="border-b"><td className="p-2">{e.category}{e.itemName ? ` (${e.itemName})` : ''}</td><td className="p-2 text-right font-semibold">₹{e.amount.toFixed(2)}</td></tr>)}</tbody>
                           </table>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t bg-gray-50 flex justify-between items-center">
                    <div>
                        <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                    </div>
                    <div className="flex items-center space-x-3">
                         <button onClick={handlePrint} className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">
                            <PrinterIcon className="w-5 h-5"/>
                            <span>Print Report</span>
                        </button>
                        <button onClick={onFinalize} className="px-4 py-2 bg-brand-success text-white font-bold rounded-md hover:bg-green-700">Finalize & Close Day</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
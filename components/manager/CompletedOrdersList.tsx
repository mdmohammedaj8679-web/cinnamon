import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { ArrowLeftIcon, SearchIcon, ArchiveXIcon } from '../ui/Icons';
import { Order } from '../../types';
import { VoidBillModal } from './VoidBillModal';

const toLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const CompletedOrdersList: React.FC = () => {
    const { state: { orders }, dispatch } = useAppContext();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [voidingBill, setVoidingBill] = useState<Order | null>(null);

    const completedOrders = useMemo(() => {
        return (Object.values(orders) as Order[])
            .filter(o => o.status === 'paid')
            .sort((a, b) => (b.closedAt || 0) - (a.closedAt || 0));
    }, [orders]);

    const filteredOrders = useMemo(() => {
        return completedOrders.filter(order => {
            const lowercasedTerm = searchTerm.toLowerCase();
            const matchesSearch =
                order.displayId.toLowerCase().includes(lowercasedTerm) ||
                order.tableId.toLowerCase().includes(lowercasedTerm) ||
                order.createdBy.toLowerCase().includes(lowercasedTerm);

            const orderDate = toLocalDateString(new Date(order.closedAt!));
            const matchesDate = !dateFilter || orderDate === dateFilter;
            return matchesSearch && matchesDate;
        });
    }, [completedOrders, searchTerm, dateFilter]);

    const handleVoidConfirm = (reason: string) => {
        if (voidingBill) {
            dispatch({ type: 'VOID_BILL', payload: { orderId: voidingBill.orderId, reason } });
        }
        setVoidingBill(null);
    };

    const getRowBgColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-50';
            default: return 'bg-white';
        }
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {voidingBill && <VoidBillModal order={voidingBill} onConfirm={handleVoidConfirm} onCancel={() => setVoidingBill(null)} />}
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Completed Orders History (Paid)</h1>
                <div className="w-10"></div>
            </header>

            <div className="p-4 bg-white border-b">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-grow">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                        <input
                            type="text"
                            placeholder="Search by Order ID, Table, or Waiter..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 border rounded-md"
                        />
                    </div>
                    <input
                        type="date"
                        value={dateFilter}
                        onChange={e => setDateFilter(e.target.value)}
                        className="p-2 border rounded-md"
                    />
                </div>
            </div>

            <main className="flex-grow p-4 overflow-y-auto">
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                            <tr>
                                <th scope="col" className="px-6 py-3">Order ID</th>
                                <th scope="col" className="px-6 py-3">Table/Room</th>
                                <th scope="col" className="px-6 py-3">Waiter</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Total</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => {
                                const subTotal = order.items.reduce((sum, item) => item.status === 'ordered' ? sum + (item.price * item.quantity) : sum, 0);
                                const total = (subTotal * (1 - order.discount/100)) * 1.05;
                                return (
                                <tr key={order.orderId} className={`border-b ${getRowBgColor(order.status)}`}>
                                    <td className="px-6 py-4 font-medium text-gray-900">{order.displayId}</td>
                                    <td className="px-6 py-4 capitalize">{order.tableId.replace('-',' ')}</td>
                                    <td className="px-6 py-4">{order.createdBy}</td>
                                    <td className="px-6 py-4">{new Date(order.closedAt!).toLocaleString()}</td>
                                    <td className="px-6 py-4 font-semibold">₹{total.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${
                                            order.paymentMethod === 'cash' ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800'
                                        }`}>
                                            {order.status}{order.paymentMethod && ` (${order.paymentMethod})`}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 flex items-center space-x-2">
                                        <button onClick={() => navigate(`/bill/${order.orderId}`)} className="text-blue-600 hover:underline">View</button>
                                        {order.status === 'paid' && (
                                            <button onClick={() => setVoidingBill(order)} title="Void Bill" className="p-1 text-red-600 hover:bg-red-100 rounded-full">
                                                <ArchiveXIcon className="w-5 h-5"/>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
                 {filteredOrders.length === 0 && <p className="text-center text-gray-500 mt-8">No orders match your search.</p>}
            </main>
        </div>
    );
};
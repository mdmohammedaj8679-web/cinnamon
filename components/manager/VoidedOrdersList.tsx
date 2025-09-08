import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { ArrowLeftIcon, SearchIcon } from '../ui/Icons';
import { Order } from '../../types';

const toLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const VoidedOrdersList: React.FC = () => {
    const { state: { orders } } = useAppContext();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');

    const voidedOrders = useMemo(() => {
        return (Object.values(orders) as Order[])
            .filter(o => o.status === 'voided')
            .sort((a, b) => (b.closedAt || 0) - (a.closedAt || 0));
    }, [orders]);

    const filteredOrders = useMemo(() => {
        return voidedOrders.filter(order => {
            const lowercasedTerm = searchTerm.toLowerCase();
            const matchesSearch =
                order.displayId.toLowerCase().includes(lowercasedTerm) ||
                order.tableId.toLowerCase().includes(lowercasedTerm) ||
                order.createdBy.toLowerCase().includes(lowercasedTerm);
                
            const orderDate = toLocalDateString(new Date(order.closedAt!));
            const matchesDate = !dateFilter || orderDate === dateFilter;
            return matchesSearch && matchesDate;
        });
    }, [voidedOrders, searchTerm, dateFilter]);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Voided Bills History</h1>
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
                                <th scope="col" className="px-6 py-3">Voided By</th>
                                <th scope="col" className="px-6 py-3">Date Voided</th>
                                <th scope="col" className="px-6 py-3">Reason</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => (
                                <tr key={order.orderId} className="bg-red-50 border-b">
                                    <td className="px-6 py-4 font-medium text-gray-900">{order.displayId}</td>
                                    <td className="px-6 py-4 capitalize">{order.tableId.replace('-',' ')}</td>
                                    <td className="px-6 py-4">{order.createdBy}</td>
                                    <td className="px-6 py-4">{new Date(order.closedAt!).toLocaleString()}</td>
                                    <td className="px-6 py-4 text-red-800 font-semibold">{order.voidReason}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => navigate(`/bill/${order.orderId}`)} className="text-blue-600 hover:underline">View</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {filteredOrders.length === 0 && <p className="text-center text-gray-500 mt-8">No voided bills match your search.</p>}
            </main>
        </div>
    );
};
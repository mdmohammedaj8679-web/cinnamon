import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { ArrowLeftIcon, SearchIcon } from '../ui/Icons';
import { Order } from '../../types';

const RunningOrderCard: React.FC<{order: Order}> = ({ order }) => {
    const [timeActive, setTimeActive] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const updateTimer = () => {
            const now = Date.now();
            const diff = now - order.createdAt;
            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);
            setTimeActive(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
        };
        updateTimer();
        const intervalId = setInterval(updateTimer, 1000);
        return () => clearInterval(intervalId);
    }, [order.createdAt]);
    
    return (
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-yellow-500">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold capitalize">{order.tableId.replace('-', ' ')}</h3>
                <span className="text-2xl font-mono font-semibold text-brand-primary">{timeActive}</span>
            </div>
            <p className="text-sm text-gray-500">Waiter: {order.createdBy}</p>
            <p className="text-sm text-gray-500">Started at: {new Date(order.createdAt).toLocaleTimeString()}</p>
            <button
                onClick={() => navigate(`/bill/${order.orderId}`)}
                className="mt-4 w-full bg-brand-primary text-white py-2 rounded-md hover:bg-brand-text transition"
            >
                View Bill
            </button>
        </div>
    );
};

export const RunningOrdersList: React.FC = () => {
    const { state: { orders } } = useAppContext();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const runningOrders = useMemo(() => {
        return (Object.values(orders) as Order[])
            .filter(o => o.status === 'pending')
            .sort((a, b) => a.createdAt - b.createdAt);
    }, [orders]);

    const filteredOrders = useMemo(() => {
        if (!searchTerm.trim()) {
            return runningOrders;
        }
        const lowercasedTerm = searchTerm.toLowerCase();
        return runningOrders.filter(order =>
            order.displayId.toLowerCase().includes(lowercasedTerm) ||
            order.tableId.toLowerCase().includes(lowercasedTerm) ||
            order.createdBy.toLowerCase().includes(lowercasedTerm)
        );
    }, [runningOrders, searchTerm]);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
             <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">All Running Orders ({filteredOrders.length})</h1>
                <div className="w-10"></div>
            </header>
            <div className="p-4 bg-white border-b">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                    <input
                        type="text"
                        placeholder="Search by Order ID, Table, or Waiter..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-md"
                    />
                </div>
            </div>
            <main className="flex-grow p-4 overflow-y-auto">
                {filteredOrders.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {filteredOrders.map(order => <RunningOrderCard key={order.orderId} order={order} />)}
                    </div>
                ) : (
                    <div className="text-center py-16">
                         <p className="text-gray-500 text-lg">{searchTerm ? "No orders match your search." : "No orders are currently running."}</p>
                    </div>
                )}
            </main>
        </div>
    );
};
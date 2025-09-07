import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Order, Expense } from '../../types';
import { ArrowLeftIcon } from '../ui/Icons';

// Helper to calculate order totals
const calculateOrderMetrics = (order: Order) => {
    const subTotalBeforeDiscount = order.items.reduce((acc, item) => (item.status === 'ordered' ? acc + item.price * item.quantity : acc), 0);
    const discountAmount = subTotalBeforeDiscount * (order.discount / 100);
    const subTotalAfterDiscount = subTotalBeforeDiscount - discountAmount;
    const tax = subTotalAfterDiscount * 0.05;
    const grandTotal = subTotalAfterDiscount + tax;
    return { subTotalAfterDiscount, tax, grandTotal };
};

// Helper to format date to YYYY-MM-DD for input fields, respecting local timezone
const toLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Donut Chart Component
const DonutChart: React.FC<{ data: { label: string; value: number; color: string }[], totalLabel: string, totalValue: number }> = ({ data, totalLabel, totalValue }) => {
    const circumference = 2 * Math.PI * 45; // r=45
    let offset = 0;

    const total = data.reduce((sum, item) => sum + item.value, 0);
    if(total === 0) {
        return <div className="w-56 h-56 flex items-center justify-center text-gray-400">No sales data</div>
    }

    return (
        <div className="relative w-56 h-56">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
                {data.map((item, index) => {
                    const percentage = (item.value / total) * 100;
                    const strokeDasharray = `${(percentage * circumference) / 100} ${circumference}`;
                    const segment = (
                        <circle
                            key={index}
                            cx="50" cy="50" r="45"
                            fill="transparent"
                            stroke={item.color}
                            strokeWidth="10"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={-offset}
                        />
                    );
                    offset += (percentage * circumference) / 100;
                    return segment;
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-brand-text">₹{totalValue.toFixed(2)}</span>
                <span className="text-sm text-gray-500">{totalLabel}</span>
            </div>
        </div>
    );
};


type FilterPreset = 'today' | 'week' | 'month' | 'year' | 'custom';

export const SalesReport: React.FC = () => {
    const { state: { orders, expenses } } = useAppContext();
    const navigate = useNavigate();
    
    const [activeFilter, setActiveFilter] = useState<FilterPreset>('today');
    const [startDate, setStartDate] = useState(toLocalDateString(new Date()));
    const [endDate, setEndDate] = useState(toLocalDateString(new Date()));

    useEffect(() => {
        if (activeFilter === 'custom') return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let start = new Date(today);

        switch(activeFilter) {
            case 'today':
                break;
            case 'week':
                start.setDate(today.getDate() - today.getDay()); // Sunday
                break;
            case 'month':
                start.setDate(1);
                break;
            case 'year':
                start = new Date(today.getFullYear(), 0, 1);
                break;
        }
        setStartDate(toLocalDateString(start));
        setEndDate(toLocalDateString(new Date()));
    }, [activeFilter]);
    
    const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setStartDate(e.target.value);
        setActiveFilter('custom');
    };
    
    const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEndDate(e.target.value);
        setActiveFilter('custom');
    };

    const reportData = useMemo(() => {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const paidOrders = (Object.values(orders) as Order[])
            .filter(o => o.status === 'paid' && o.closedAt && o.closedAt >= start.getTime() && o.closedAt <= end.getTime());

        const relevantExpenses = expenses.filter(e => {
            const expenseDate = new Date(e.date + "T00:00:00");
            return expenseDate >= start && expenseDate <= end;
        });

        let totalSales = 0;
        let subTotalAfterDiscount = 0;
        let totalTax = 0;
        const salesByPaymentMethod = { cash: 0, online: 0 };
        
        paidOrders.forEach(order => {
            const metrics = calculateOrderMetrics(order);
            totalSales += metrics.grandTotal;
            subTotalAfterDiscount += metrics.subTotalAfterDiscount;
            totalTax += metrics.tax;
            if (order.paymentMethod) {
                salesByPaymentMethod[order.paymentMethod] += metrics.grandTotal;
            }
        });
        
        const totalExpenses = relevantExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        const netProfit = subTotalAfterDiscount - totalExpenses;

        return {
            totalSales,
            totalExpenses,
            netProfit,
            totalTax,
            cashSales: salesByPaymentMethod.cash,
            onlineSales: salesByPaymentMethod.online,
            relevantExpenses
        };
    }, [orders, expenses, startDate, endDate]);

    const chartData = [
        { label: 'Net Profit', value: Math.max(0, reportData.netProfit), color: '#2E7D32' }, // Green
        { label: 'Total Expenses', value: reportData.totalExpenses, color: '#C62828' }, // Red
        { label: 'Taxes (GST)', value: reportData.totalTax, color: '#A1887F' }, // Gray/Brown
    ];

    const FilterButton: React.FC<{label: string, value: FilterPreset}> = ({label, value}) => (
        <button onClick={() => setActiveFilter(value)} className={`px-4 py-2 text-sm font-semibold rounded-full ${activeFilter === value ? 'bg-brand-primary text-white' : 'bg-gray-200 hover:bg-gray-300'}`}>
            {label}
        </button>
    );

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-brand-accent transition">
                    <ArrowLeftIcon className="w-6 h-6 text-brand-primary" />
                </button>
                <h1 className="text-xl font-bold text-brand-text">Sales Report</h1>
                <div className="w-10"></div>
            </header>

            <div className="p-4 bg-white border-b space-y-4">
                 <div className="flex flex-wrap items-center gap-2">
                    <FilterButton label="Today" value="today" />
                    <FilterButton label="This Week" value="week" />
                    <FilterButton label="This Month" value="month" />
                    <FilterButton label="This Year" value="year" />
                </div>
                <div className="flex flex-col md:flex-row gap-4 items-center border-t pt-4">
                     <span className={`px-4 py-2 text-sm font-semibold rounded-full ${activeFilter === 'custom' ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Custom</span>
                     <div className="flex items-center gap-2">
                        <label htmlFor="start-date" className="text-sm font-medium">From:</label>
                        <input type="date" id="start-date" value={startDate} onChange={handleStartDateChange} className="p-2 border rounded-md"/>
                     </div>
                     <div className="flex items-center gap-2">
                        <label htmlFor="end-date" className="text-sm font-medium">To:</label>
                        <input type="date" id="end-date" value={endDate} onChange={handleEndDateChange} className="p-2 border rounded-md"/>
                     </div>
                </div>
            </div>

            <main className="flex-grow p-4 overflow-y-auto">
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 className="text-xl font-bold mb-4">Financial Overview</h3>
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <DonutChart data={chartData} totalLabel="Total Sales" totalValue={reportData.totalSales} />
                        <div className="flex-grow w-full">
                            <ul className="space-y-3">
                                {chartData.map(item => (
                                    <li key={item.label} className="flex justify-between items-center text-lg p-2 rounded-md" style={{borderLeft: `8px solid ${item.color}`}}>
                                        <div className="flex items-center">
                                            <span className="font-semibold">{item.label}</span>
                                            <span className="text-sm text-gray-500 ml-2">({(reportData.totalSales > 0 ? (item.value / reportData.totalSales) * 100 : 0).toFixed(1)}%)</span>
                                        </div>
                                        <span className="font-bold">₹{item.value.toFixed(2)}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-4 grid grid-cols-2 gap-4">
                               <div className="p-3 bg-green-50 rounded-lg text-center">
                                   <p className="text-sm text-green-800">Cash Sales</p>
                                   <p className="font-bold text-lg text-green-900">₹{reportData.cashSales.toFixed(2)}</p>
                               </div>
                               <div className="p-3 bg-blue-50 rounded-lg text-center">
                                   <p className="text-sm text-blue-800">Online Sales</p>
                                   <p className="font-bold text-lg text-blue-900">₹{reportData.onlineSales.toFixed(2)}</p>
                               </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4 max-w-4xl mx-auto">
                    {/* FIX: Use reportData instead of filteredData */}
                    <h3 className="text-xl font-bold mb-2">Expenses ({reportData.relevantExpenses.length})</h3>
                     <div className="max-h-96 overflow-y-auto border rounded-lg">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 sticky top-0"><tr><th className="p-2 text-left">Category/Item</th><th className="p-2 text-right">Amount</th></tr></thead>
                            <tbody>
                                {/* FIX: Use reportData instead of filteredData */}
                                {reportData.relevantExpenses.map(exp => (
                                    <tr key={exp.id} className="border-b hover:bg-gray-50">
                                        <td className="p-2">{exp.category}{exp.itemName ? ` (${exp.itemName})`: ''}</td>
                                        <td className="p-2 text-right font-semibold">₹{exp.amount.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};
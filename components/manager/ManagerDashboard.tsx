import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Order } from '../../types';
import { DayEndReportModal } from './DayEndReportModal';
import { UtensilsIcon, UsersIcon, DollarSignIcon, BarChartIcon, BookOpenIcon, ArchiveXIcon, ClockIcon, CalendarCheckIcon, CheckCircleIcon, ClipboardListIcon } from '../ui/Icons';

const managerLinks = [
    { key: 'take-order', path: '/take-order', label: 'Take Order / View Tables', Icon: UtensilsIcon },
    { key: 'running-orders', path: '/running-orders', label: 'All Running Orders', Icon: ClockIcon },
    { key: 'completed-orders', path: '/completed-orders', label: 'Completed Orders', Icon: CheckCircleIcon },
    { key: 'voided-orders', path: '/voided-orders', label: 'Voided Bills', Icon: ArchiveXIcon },
    { key: 'manage-waiters', path: '/manage-waiters', label: 'Manage Waiters', Icon: UsersIcon },
    { key: 'manage-inventory', path: '/manage-inventory', label: 'Manage Inventory', Icon: ClipboardListIcon },
    { key: 'daily-expenses', path: '/daily-expenses', label: 'Daily Expenses', Icon: DollarSignIcon },
    { key: 'sales-report', path: '/sales-report', label: 'Sales Report', Icon: BarChartIcon },
    { key: 'manage-menu', path: '/manage-menu', label: 'Manage Menu', Icon: BookOpenIcon },
    { key: 'day-end-report', label: 'Finalize Day / Report', Icon: CalendarCheckIcon },
];

export const ManagerDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { state, dispatch } = useAppContext();
    const { orders, expenses, dayStartDate } = state;

    const [showDayEndModal, setShowDayEndModal] = useState(false);

    const dayData = useMemo(() => {
        if (!dayStartDate) return { orders: [], expenses: [] };

        const dayOrders = (Object.values(orders) as Order[]).filter(o => 
            (o.status === 'paid' || o.status === 'voided') && o.closedAt && o.closedAt >= dayStartDate
        );

        // This date comparison is tricky due to timezones. Assuming YYYY-MM-DD is local.
        const dayStartAsDate = new Date(dayStartDate);
        dayStartAsDate.setHours(0,0,0,0);
        
        const dayExpenses = expenses.filter(e => {
            const expenseDate = new Date(e.date + "T00:00:00");
            return expenseDate.getTime() >= dayStartAsDate.getTime();
        });

        return { orders: dayOrders, expenses: dayExpenses };
    }, [orders, expenses, dayStartDate]);

    const handleFinalizeDay = () => {
        if (window.confirm('Are you sure you want to finalize and close the business day? This action cannot be undone for the current report.')) {
            dispatch({ type: 'FINALIZE_DAY' });
            setShowDayEndModal(false);
        }
    };
    
    const handleLinkClick = (key: string, path?: string) => {
        if (key === 'day-end-report') {
            setShowDayEndModal(true);
        } else if (path) {
            navigate(path);
        }
    };

    if (!dayStartDate) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                 <CalendarCheckIcon className="w-24 h-24 text-brand-accent mb-4" />
                <h2 className="text-2xl font-bold text-brand-text mb-4">No Active Business Day</h2>
                <p className="text-brand-secondary mb-6">Start a new business day to begin taking orders and tracking sales.</p>
                <button 
                    onClick={() => dispatch({ type: 'START_DAY' })} 
                    className="px-8 py-4 bg-brand-success text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition transform hover:scale-105"
                >
                    Start Business Day
                </button>
            </div>
        )
    }

    return (
        <div className="p-4">
            {showDayEndModal && (
                <DayEndReportModal
                    orders={dayData.orders}
                    expenses={dayData.expenses}
                    dayStartDate={dayStartDate}
                    onClose={() => setShowDayEndModal(false)}
                    onFinalize={handleFinalizeDay}
                />
            )}
            <h2 className="text-2xl font-bold mb-6 text-brand-text">Manager Dashboard</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {managerLinks.map(({ key, path, label, Icon }) => (
                    <button
                        key={key}
                        onClick={() => handleLinkClick(key, path)}
                        className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-brand-primary hover:bg-brand-accent transform hover:-translate-y-1 flex flex-col items-center justify-center"
                    >
                        <Icon className="w-10 h-10 mb-3" />
                        <span className="font-semibold text-center">{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
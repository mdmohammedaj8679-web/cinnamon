import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsIcon, BedIcon, UsersIcon, DollarSignIcon, BarChartIcon, BookOpenIcon, ArchiveXIcon } from '../ui/Icons';
import { FaClipboardList, FaCheckCircle } from 'react-icons/fa';

const managerLinks = [
    { path: '/take-order', label: 'Take Order / View Tables', Icon: UtensilsIcon },
    { path: '/running-orders', label: 'All Running Orders', Icon: ({className}) => <div className={className}>🏃‍♂️</div> },
    { path: '/completed-orders', label: 'Completed Orders', Icon: FaCheckCircle },
    { path: '/voided-orders', label: 'Voided Bills', Icon: ArchiveXIcon },
    { path: '/manage-waiters', label: 'Manage Waiters', Icon: UsersIcon },
    { path: '/daily-expenses', label: 'Daily Expenses', Icon: DollarSignIcon },
    { path: '/sales-report', label: 'Sales Report', Icon: BarChartIcon },
    { path: '/manage-menu', label: 'Manage Menu', Icon: BookOpenIcon },
];

export const ManagerDashboard: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-6 text-brand-text">Manager Dashboard</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {managerLinks.map(({ path, label, Icon }) => (
                    <button
                        key={path}
                        onClick={() => navigate(path)}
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
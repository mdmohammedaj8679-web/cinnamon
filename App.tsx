import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { TableLayout } from './components/TableLayout';
import { OrderScreen } from './components/OrderScreen';
import { BillScreen } from './components/BillScreen';
import { RunningOrdersList } from './components/manager/RunningOrdersList';
import { CompletedOrdersList } from './components/manager/CompletedOrdersList';
import { VoidedOrdersList } from './components/manager/VoidedOrdersList';
import { ManageWaiters } from './components/manager/ManageWaiters';
import { DailyExpenses } from './components/manager/DailyExpenses';
import { SalesReport } from './components/manager/SalesReport';
import { ManageMenu } from './components/manager/ManageMenu';
import { ManageInventory } from './components/manager/ManageInventory';
import { PrintableBill } from './components/PrintableBill';
import { PrintableDayEndReport } from './components/manager/PrintableDayEndReport';

const ManagerRoute: React.FC = () => {
    const { state: { user } } = useAppContext();
    if (!user || user.role !== 'manager') {
        return <Navigate to="/" replace />;
    }
    return <Outlet />;
};

const AppRoutes: React.FC = () => {
    const { state: { user } } = useAppContext();

    if (!user) {
        return <LoginPage />;
    }

    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/order/:tableId" element={<OrderScreen />} />
            <Route path="/order/:tableId/:orderId" element={<OrderScreen />} />
            <Route path="/bill/:orderId" element={<BillScreen />} />
            <Route path="/print/:orderId" element={<PrintableBill />} />
            <Route path="/print-day-report" element={<PrintableDayEndReport />} />
            
            <Route path="/take-order" element={<TableLayout />} />

            {/* Manager-Only Routes */}
            <Route element={<ManagerRoute />}>
                <Route path="/running-orders" element={<RunningOrdersList />} />
                <Route path="/completed-orders" element={<CompletedOrdersList />} />
                <Route path="/voided-orders" element={<VoidedOrdersList />} />
                <Route path="/manage-waiters" element={<ManageWaiters />} />
                <Route path="/daily-expenses" element={<DailyExpenses />} />
                <Route path="/sales-report" element={<SalesReport />} />
                <Route path="/manage-menu" element={<ManageMenu />} />
                <Route path="/manage-inventory" element={<ManageInventory />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

const App: React.FC = () => {
    return (
        <AppProvider>
            <HashRouter>
                <AppRoutes />
            </HashRouter>
        </AppProvider>
    );
};

export default App;
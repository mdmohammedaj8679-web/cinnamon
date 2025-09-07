import React, { createContext, useContext, useReducer, useEffect, ReactNode, Dispatch } from 'react';
import { AppState, User, Order, OrderItem, Expense, MenuItem } from '../types';
import { initialData } from '../data/initialData';

// Helper to load state from localStorage
const loadState = (): AppState => {
  try {
    const serializedState = localStorage.getItem('appState');
    if (serializedState === null) {
      // No stored state, return fresh initial data, ensuring user is logged out.
      return { ...initialData, user: null };
    }
    
    const storedState = JSON.parse(serializedState);
    
    // Start with the default structure, then layer the stored state on top.
    // This is a robust pattern that prevents crashes if the stored state shape is outdated.
    const mergedState: AppState = {
      ...initialData,
      ...storedState,
      user: null, // Always start logged out
    };

    return mergedState;
    
  } catch (err) {
    console.error("Could not load state from localStorage, returning initial data.", err);
    // On error, return fresh initial data, ensuring user is logged out.
    return { ...initialData, user: null };
  }
};

type Action =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'CREATE_ORDER'; payload: { tableId: string; order: Order } }
  | { type: 'ADD_ITEMS_TO_ORDER'; payload: { orderId: string; items: Omit<OrderItem, 'status'>[] } }
  | { type: 'VOID_ITEM'; payload: { orderId: string; itemId: string; reason: string } }
  | { type: 'PROCESS_PAYMENT'; payload: { orderId: string; method: 'cash' | 'online' } }
  | { type: 'APPLY_DISCOUNT'; payload: { orderId: string; discount: number } }
  | { type: 'VOID_BILL'; payload: { orderId: string, reason: string } }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: { userId: string } }
  | { type: 'ADD_EXPENSE'; payload: Omit<Expense, 'id'> }
  | { type: 'DELETE_EXPENSE'; payload: { expenseId: string } }
  | { type: 'ADD_MENU_ITEM', payload: { categoryName: string; item: MenuItem } }
  | { type: 'UPDATE_MENU_ITEM', payload: { categoryName: string; item: MenuItem } }
  | { type: 'DELETE_MENU_ITEM', payload: { categoryName: string; itemId: string } };

const appReducer = (state: AppState, action: Action): AppState => {
    switch (action.type) {
        case 'LOGIN':
            return { ...state, user: action.payload };
        case 'LOGOUT':
            return { ...state, user: null };
        case 'CREATE_ORDER': {
            const { tableId, order } = action.payload;
            const newOrders = { ...state.orders, [order.orderId]: order };
            const newTables = state.tables.map(t =>
                t.id === tableId ? { ...t, status: 'occupied' as 'occupied', activeOrderId: order.orderId } : t
            );
            return { ...state, orders: newOrders, tables: newTables };
        }
        case 'ADD_ITEMS_TO_ORDER': {
            const { orderId, items } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;
            
            const newItems = items.map(item => ({ ...item, status: 'ordered' as 'ordered' }));

            const updatedOrder = { ...order, items: [...order.items, ...newItems] };
            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder } };
        }
        case 'VOID_ITEM': {
            const { orderId, itemId, reason } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;
            
            // This logic is slightly flawed as multiple items can have the same ID.
            // A truly robust solution would use a unique identifier for each line item.
            // For now, we'll void the first match that is currently 'ordered'.
            let itemVoided = false;
            const updatedItems = order.items.map(item => {
                if (!itemVoided && item.id === itemId && item.status === 'ordered') {
                    itemVoided = true;
                    return { ...item, status: 'voided' as 'voided', note: reason };
                }
                return item;
            });
            
            const updatedOrder = { ...order, items: updatedItems };
            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder } };
        }
        case 'PROCESS_PAYMENT': {
            const { orderId, method } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;
            
            const now = Date.now();
            const updatedOrder = { ...order, status: 'paid' as 'paid', paymentMethod: method, closedAt: now };
            const updatedTables = state.tables.map(t =>
                t.id === order.tableId ? { ...t, status: 'vacant' as 'vacant', activeOrderId: undefined } : t
            );
            
            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder }, tables: updatedTables };
        }
        case 'APPLY_DISCOUNT': {
            const { orderId, discount } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;

            const updatedOrder = { ...order, discount };
            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder } };
        }
        case 'VOID_BILL': {
            const { orderId, reason } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;

            const now = Date.now();
            const updatedOrder = { ...order, status: 'voided' as 'voided', voidReason: reason, closedAt: now };
             const updatedTables = state.tables.map(t =>
                t.id === order.tableId ? { ...t, status: 'vacant' as 'vacant', activeOrderId: undefined } : t
            );

            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder }, tables: updatedTables };
        }
        case 'ADD_USER':
            return { ...state, users: [...state.users, action.payload] };
        case 'UPDATE_USER':
            return {
                ...state,
                users: state.users.map(u => u.id === action.payload.id ? action.payload : u)
            };
        case 'DELETE_USER':
            return { ...state, users: state.users.filter(u => u.id !== action.payload.userId) };
        case 'ADD_EXPENSE': {
            const newExpense: Expense = { ...action.payload, id: `exp-${Date.now()}` };
            return { ...state, expenses: [...state.expenses, newExpense] };
        }
        case 'DELETE_EXPENSE':
            return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload.expenseId) };
        
        case 'ADD_MENU_ITEM': {
            const { categoryName, item } = action.payload;
            return {
                ...state,
                menu: state.menu.map(c => c.name === categoryName ? { ...c, items: [...c.items, item] } : c)
            }
        }
        case 'UPDATE_MENU_ITEM': {
            const { categoryName, item } = action.payload;
            return {
                ...state,
                menu: state.menu.map(c => c.name === categoryName ? { ...c, items: c.items.map(i => i.id === item.id ? item : i) } : c)
            }
        }
        case 'DELETE_MENU_ITEM': {
             const { categoryName, itemId } = action.payload;
             return {
                 ...state,
                 menu: state.menu.map(c => c.name === categoryName ? { ...c, items: c.items.filter(i => i.id !== itemId) } : c)
             }
        }

        default:
            return state;
    }
};

const AppContext = createContext<{ state: AppState; dispatch: Dispatch<Action> } | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, undefined, loadState);

  useEffect(() => {
    // Save the entire state to localStorage
    localStorage.setItem('appState', JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
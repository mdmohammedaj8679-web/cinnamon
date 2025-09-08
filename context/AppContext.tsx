import React, { createContext, useContext, useReducer, useEffect, ReactNode, Dispatch } from 'react';
import { AppState, User, Order, OrderItem, Expense, MenuItem, InventoryItem, StockHistoryEntry } from '../types';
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
  | { type: 'ADD_ITEMS_TO_ORDER'; payload: { orderId: string; items: Omit<OrderItem, 'status' | 'orderItemId' | 'addedBy'>[] } }
  | { type: 'VOID_ITEM'; payload: { orderId: string; orderItemId: string; reason: string } }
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
  | { type: 'DELETE_MENU_ITEM', payload: { categoryName: string; itemId: string } }
  | { type: 'START_DAY' }
  | { type: 'FINALIZE_DAY' }
  | { type: 'ADD_INVENTORY_ITEM', payload: Omit<InventoryItem, 'id' | 'history'> }
  | { type: 'UPDATE_INVENTORY_ITEM', payload: InventoryItem }
  | { type: 'DELETE_INVENTORY_ITEM', payload: { itemId: string } }
  | { type: 'UPDATE_INVENTORY_LINK'; payload: { menuItemId: string; newInventoryItemId: string | null } };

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
            if (!order || !state.user) return state;
            
            const newItems: OrderItem[] = items.map(item => ({
                ...item,
                status: 'ordered' as 'ordered',
                orderItemId: `item-${Date.now()}-${Math.random()}`,
                addedBy: state.user.name,
            }));

            const updatedOrder = { ...order, items: [...order.items, ...newItems] };
            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder } };
        }
        case 'VOID_ITEM': {
            const { orderId, orderItemId, reason } = action.payload;
            const order = state.orders[orderId];
            if (!order) return state;
            
            const updatedItems = order.items.map(item => {
                if (item.orderItemId === orderItemId) {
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
            
            // Deduct from inventory
            const newInventoryItems = [...state.inventoryItems];
            order.items.forEach(orderItem => {
                if (orderItem.status === 'voided') return; // Don't deduct voided items

                const menuItemId = orderItem.id.split('-')[0];
                const invItemIndex = newInventoryItems.findIndex(inv => inv.menuItemId === menuItemId);

                if (invItemIndex > -1) {
                    const currentItem = newInventoryItems[invItemIndex];
                    const newStock = currentItem.stock - orderItem.quantity;
                    const historyEntry: StockHistoryEntry = {
                        timestamp: now,
                        action: 'sale',
                        quantityChange: -orderItem.quantity,
                        newStockLevel: newStock,
                        details: `Order ID: ${order.displayId}`,
                    };
                    
                    newInventoryItems[invItemIndex] = {
                        ...currentItem,
                        stock: newStock,
                        sold: currentItem.sold + orderItem.quantity,
                        history: [...currentItem.history, historyEntry],
                    };
                }
            });

            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder }, tables: updatedTables, inventoryItems: newInventoryItems };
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

            // Restore inventory if the bill was previously paid
            let updatedInventoryItems = state.inventoryItems;
            if (order.status === 'paid') {
                const newInventoryItems = [...state.inventoryItems];
                order.items.forEach(orderItem => {
                    if (orderItem.status === 'voided') return;

                    const menuItemId = orderItem.id.split('-')[0];
                    const invItemIndex = newInventoryItems.findIndex(inv => inv.menuItemId === menuItemId);

                    if (invItemIndex > -1) {
                        const currentItem = newInventoryItems[invItemIndex];
                        const newStock = currentItem.stock + orderItem.quantity;
                        const historyEntry: StockHistoryEntry = {
                            timestamp: now,
                            action: 'void',
                            quantityChange: +orderItem.quantity,
                            newStockLevel: newStock,
                            details: `Voided Order ID: ${order.displayId}`,
                        };

                        newInventoryItems[invItemIndex] = {
                            ...currentItem,
                            stock: newStock,
                            sold: currentItem.sold - orderItem.quantity,
                            history: [...currentItem.history, historyEntry],
                        };
                    }
                });
                updatedInventoryItems = newInventoryItems;
            }

            return { ...state, orders: { ...state.orders, [orderId]: updatedOrder }, tables: updatedTables, inventoryItems: updatedInventoryItems };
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
             const newMenu = state.menu.map(category => {
                if (category.name === categoryName) {
                    const updatedItems = category.items.filter(item => item.id !== itemId);
                    return { ...category, items: updatedItems };
                }
                return category;
             });
             return { ...state, menu: newMenu };
        }

        case 'START_DAY':
            if (state.dayStartDate) return state; // Prevent starting a new day if one is already active
            return { ...state, dayStartDate: Date.now() };

        case 'FINALIZE_DAY':
            // Finalizing the day sets the start date to null, ready for the next day to begin.
            // Data is preserved for historical reporting.
            return { ...state, dayStartDate: null };
        
        case 'ADD_INVENTORY_ITEM': {
            const newItemPayload = action.payload;
            const initialHistoryEntry: StockHistoryEntry = {
                timestamp: Date.now(),
                action: 'stock_adjusted',
                quantityChange: newItemPayload.stock,
                newStockLevel: newItemPayload.stock,
                details: 'Initial stock',
            };
            const newItem: InventoryItem = {
                ...newItemPayload,
                id: `inv-${Date.now()}`,
                history: [initialHistoryEntry],
            };
            return { ...state, inventoryItems: [...state.inventoryItems, newItem] };
        }
        case 'UPDATE_INVENTORY_ITEM': {
            const originalItem = state.inventoryItems.find(item => item.id === action.payload.id);
            if (!originalItem) return state;

            const updatedItemPayload = action.payload;
            const newHistory: StockHistoryEntry[] = [...originalItem.history]; // Start with existing history

            if (originalItem.stock !== updatedItemPayload.stock) {
                const quantityChange = updatedItemPayload.stock - originalItem.stock;
                const actionType = quantityChange > 0 ? 'stock_received' : 'stock_adjusted';
                newHistory.push({
                    timestamp: Date.now(),
                    action: actionType,
                    quantityChange: quantityChange,
                    newStockLevel: updatedItemPayload.stock,
                    details: 'Manual update',
                });
            }
            
            const finalUpdatedItem = { ...updatedItemPayload, history: newHistory };

            return {
                ...state,
                inventoryItems: state.inventoryItems.map(item =>
                    item.id === action.payload.id ? finalUpdatedItem : item
                )
            };
        }
        case 'DELETE_INVENTORY_ITEM':
            return {
                ...state,
                inventoryItems: state.inventoryItems.filter(item => item.id !== action.payload.itemId)
            };
        
        case 'UPDATE_INVENTORY_LINK': {
            const { menuItemId, newInventoryItemId } = action.payload;

            const updatedInventoryItems = state.inventoryItems.map(inv => {
                const wasLinked = inv.menuItemId === menuItemId;
                const shouldBeLinked = inv.id === newInventoryItemId;

                // Case 1: This item should be linked.
                if (shouldBeLinked) {
                    return { ...inv, menuItemId: menuItemId };
                }
                
                // Case 2: This item was linked, but shouldn't be anymore.
                if (wasLinked && !shouldBeLinked) {
                    const updatedInv = { ...inv };
                    delete updatedInv.menuItemId;
                    return updatedInv;
                }

                // Case 3: No change for this item.
                return inv;
            });

            return { ...state, inventoryItems: updatedInventoryItems };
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
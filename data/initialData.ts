import { AppState, Table, User, InventoryItem, MenuItem } from '../types';
import { MENU_DATA } from './menu';
import { TABLE_COUNT, ROOM_COUNT } from '../constants';

const generateTables = (): Table[] => {
  const tables: Table[] = [];
  for (let i = 1; i <= TABLE_COUNT; i++) {
    tables.push({
      id: `table-${i}`,
      name: `Table ${i}`,
      type: 'table',
      status: 'vacant',
    });
  }
  for (let i = 1; i <= ROOM_COUNT; i++) {
    tables.push({
      id: `room-${i}`,
      name: `Room ${i}`,
      type: 'room',
      status: 'vacant',
    });
  }
  return tables;
};

const initialUsers: User[] = [
  { id: 'user-1', name: 'Manager', pin: '1234', role: 'manager' },
  { id: 'user-2', name: 'Waiter A', pin: '0001', role: 'waiter' },
  { id: 'user-3', name: 'Waiter B', pin: '0002', role: 'waiter' },
];

const generateInitialInventory = (): InventoryItem[] => {
  const inventory: InventoryItem[] = [];
  const trackedMenuItemIds = new Set<string>();

  // Helper to create an inventory item from a menu item
  const createInventoryItem = (menuItem: MenuItem, category: string, unit: string, threshold: number) => {
    inventory.push({
      id: `inv-${menuItem.id}`,
      name: menuItem.name,
      category,
      unit,
      stock: 0,
      sold: 0,
      lowStockThreshold: threshold,
      menuItemId: menuItem.id,
      history: [],
    });
    trackedMenuItemIds.add(menuItem.id);
  };

  // Auto-populate from Menu Data
  MENU_DATA.forEach(category => {
    if (category.name === 'Cocktails & Beer') {
      category.items.forEach(item => {
        if (item.id.startsWith('be')) { // Assumes beer IDs start with 'be'
          createInventoryItem(item, 'Beer', 'bottles', 12);
        }
      });
    }
    if (category.name === 'Goan Drinks') {
      category.items.forEach(item => {
        createInventoryItem(item, 'Goan Drinks', 'bottles', 12);
      });
    }
    if (category.name === 'Mocktails & Cool Stuff') {
       category.items.forEach(item => {
        if (item.id === 'cs5') { // Breezer
             createInventoryItem(item, 'Alcopop', 'bottles', 12);
        }
        if (item.id === 'cs4') { // Red Bull
             createInventoryItem(item, 'Energy Drinks', 'cans', 6);
        }
         if (item.id === 'cs7') { // Tonic Water
             createInventoryItem(item, 'Mixers', 'cans', 12);
        }
      });
    }
  });

  // Add other manually tracked items
  inventory.push(
    { id: 'inv-manual-1', name: 'Coca-Cola (300ml)', category: 'Soft Drinks', unit: 'bottles', stock: 72, sold: 0, lowStockThreshold: 24, history: [] },
    { id: 'inv-manual-2', name: 'Sprite (300ml)', category: 'Soft Drinks', unit: 'bottles', stock: 48, sold: 0, lowStockThreshold: 24, history: [] },
    { id: 'inv-manual-3', name: 'Mineral Water (1L)', category: 'Water', unit: 'bottles', stock: 48, sold: 0, lowStockThreshold: 24, history: [] }
  );
  
  return inventory;
};


export const initialData: AppState = {
  users: initialUsers,
  user: null,
  tables: generateTables(),
  menu: MENU_DATA,
  orders: {},
  expenses: [],
  dayStartDate: null,
  inventoryItems: generateInitialInventory(),
};
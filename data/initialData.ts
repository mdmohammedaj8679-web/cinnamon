import { AppState, Table, User } from '../types';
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

export const initialData: AppState = {
  users: initialUsers,
  user: null,
  tables: generateTables(),
  menu: MENU_DATA,
  orders: {},
  expenses: [],
};
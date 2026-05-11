export interface User {
  id: string;
  username: string;
  password: string;
  realName: string;
  email: string;
  phone: string;
  role: Role;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export type Role = 'admin' | 'inventory' | 'sales' | 'production' | 'user';

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
}

export interface RolePermission {
  role: Role;
  permissions: string[];
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  price: number;
  location: string;
  supplier: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrder {
  id: string;
  orderNo: string;
  customerName: string;
  customerPhone: string;
  items: SalesOrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface BOM {
  id: string;
  code: string;
  productName: string;
  version: string;
  items: BOMItem[];
  totalCost: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface BOMItem {
  id: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  cost: number;
}

export interface ProductionOrder {
  id: string;
  orderNo: string;
  bomId: string;
  productName: string;
  quantity: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackupRecord {
  id: string;
  fileName: string;
  size: number;
  type: 'full' | 'incremental';
  status: 'success' | 'failed';
  createdAt: string;
}

export interface SidebarItem {
  id: string;
  name: string;
  icon: string;
  path: string;
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
}

export interface DashboardStats {
  totalInventory: number;
  totalOrders: number;
  totalProduction: number;
  totalUsers: number;
  lowStockCount: number;
  pendingOrders: number;
}

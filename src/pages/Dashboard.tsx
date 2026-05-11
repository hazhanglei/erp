import React from 'react';
import { useAuth } from '../context/AuthContext';
import { mockInventory, mockSalesOrders, mockProductionOrders, mockUsers } from '../data/mockData';
import { formatCurrency } from '../utils/helpers';
import {
  Package,
  ShoppingCart,
  Factory,
  Users,
  AlertTriangle,
  Clock,
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const stats = {
    totalInventory: mockInventory.length,
    totalOrders: mockSalesOrders.length,
    totalProduction: mockProductionOrders.length,
    totalUsers: mockUsers.length,
    lowStockCount: mockInventory.filter((item) => item.status === 'low_stock').length,
    pendingOrders: mockSalesOrders.filter((order) => order.status === 'pending').length,
    totalInventoryValue: mockInventory.reduce((sum, item) => sum + item.price * item.quantity, 0),
    totalSalesAmount: mockSalesOrders.reduce((sum, order) => sum + order.totalAmount, 0),
  };

  const recentOrders = mockSalesOrders.slice(0, 5);
  const lowStockItems = mockInventory.filter((item) => item.status === 'low_stock' || item.status === 'out_of_stock');

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      pending: '待确认',
      confirmed: '已确认',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消',
    };
    return texts[status] || status;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">仪表盘</h1>
          <p className="text-gray-500 mt-1">欢迎回来, {user?.realName}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-500">今天是</p>
          <p className="text-lg font-semibold text-gray-800">
            {new Date().toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'long',
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">库存数量</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalInventory}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">销售订单</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalOrders}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">生产订单</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalProduction}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <Factory className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">系统用户</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalUsers}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">库存总价值</h2>
          <div className="text-5xl font-bold text-primary-600">
            {formatCurrency(stats.totalInventoryValue)}
          </div>
          <p className="text-gray-500 mt-2">所有库存物品的总价值</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">销售总额</h2>
          <div className="text-5xl font-bold text-green-600">
            {formatCurrency(stats.totalSalesAmount)}
          </div>
          <p className="text-gray-500 mt-2">所有订单的总金额</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">最近订单</h2>
            {stats.pendingOrders > 0 && (
              <span className="flex items-center text-yellow-600 text-sm">
                <Clock className="w-4 h-4 mr-1" />
                {stats.pendingOrders} 个待确认
              </span>
            )}
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800">{order.orderNo}</p>
                  <p className="text-sm text-gray-500">{order.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">{formatCurrency(order.totalAmount)}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">库存预警</h2>
            {lowStockItems.length > 0 && (
              <span className="flex items-center text-red-600 text-sm">
                <AlertTriangle className="w-4 h-4 mr-1" />
                {lowStockItems.length} 项需要补货
              </span>
            )}
          </div>
          <div className="space-y-3">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">{item.code} - 当前库存: {item.quantity} {item.unit}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.status === 'out_of_stock' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                  }`}>
                    {item.status === 'out_of_stock' ? '缺货' : '库存不足'}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>所有库存正常</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

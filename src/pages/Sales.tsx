import React, { useState } from 'react';
import { mockSalesOrders, mockInventory } from '../data/mockData';
import { formatDate, formatCurrency, generateId, generateOrderNo } from '../utils/helpers';
import type { SalesOrder, SalesOrderItem } from '../types';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  ShoppingCart,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
} from 'lucide-react';

const Sales: React.FC = () => {
  const [orders, setOrders] = useState<SalesOrder[]>(mockSalesOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<SalesOrder>>({ items: [] });
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-4 h-4" /> },
      confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <CheckCircle className="w-4 h-4" /> },
      shipped: { bg: 'bg-orange-100', text: 'text-orange-800', icon: <Truck className="w-4 h-4" /> },
      completed: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-4 h-4" /> },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="w-4 h-4" /> },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: null };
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

  const calculateTotal = (items: SalesOrderItem[]) => {
    return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      orderNo: generateOrderNo(),
      customerName: '',
      customerPhone: '',
      items: [],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (order: SalesOrder) => {
    setIsEditMode(true);
    setFormData(order);
    setIsModalOpen(true);
  };

  const openViewModal = (order: SalesOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
    setFormData({ items: [] });
  };

  const addOrderItem = () => {
    const newItem: SalesOrderItem = {
      id: generateId(),
      productId: '',
      productName: '',
      quantity: 1,
      unitPrice: 0,
      amount: 0,
    };
    setFormData({ ...formData, items: [...(formData.items || []), newItem] });
  };

  const updateOrderItem = (index: number, field: keyof SalesOrderItem, value: string | number) => {
    const items = [...(formData.items || [])];
    items[index] = { ...items[index], [field]: value };
    if (field === 'productId') {
      const inventoryItem = mockInventory.find((item) => item.id === value);
      if (inventoryItem) {
        items[index].productName = inventoryItem.name;
        items[index].unitPrice = inventoryItem.price;
        items[index].amount = inventoryItem.price * items[index].quantity;
      }
    }
    if (field === 'quantity') {
      items[index].amount = items[index].unitPrice * Number(value);
    }
    setFormData({ ...formData, items });
  };

  const removeOrderItem = (index: number) => {
    const items = (formData.items || []).filter((_, i) => i !== index);
    setFormData({ ...formData, items });
  };

  const handleSave = () => {
    if (!formData.orderNo || !formData.customerName) return;
    if (!formData.items || formData.items.length === 0) return;

    if (isEditMode) {
      const orderId = formData.id;
      const { id, ...rest } = formData;
      setOrders(orders.map((order) => (order.id === orderId ? { ...order, ...rest, id: orderId, updatedAt: new Date().toISOString() } as SalesOrder : order)));
    } else {
      const newOrder: SalesOrder = {
        id: generateId(),
        orderNo: formData.orderNo || '',
        customerName: formData.customerName || '',
        customerPhone: formData.customerPhone || '',
        items: formData.items || [],
        totalAmount: calculateTotal(formData.items || []),
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOrders([...orders, newOrder]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个销售订单吗？')) {
      setOrders(orders.filter((order) => order.id !== id));
    }
  };

  const handleStatusChange = (id: string, status: string) => {
    setOrders(orders.map((order) => (order.id === id ? { ...order, status, updatedAt: new Date().toISOString() } as SalesOrder : order)));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">销售管理</h1>
          <p className="text-gray-500 mt-1">管理销售订单信息</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          创建订单
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索订单号或客户名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">全部状态</option>
            <option value="pending">待确认</option>
            <option value="confirmed">已确认</option>
            <option value="shipped">已发货</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>订单号</th>
              <th>客户名称</th>
              <th>订单金额</th>
              <th>状态</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => {
              const badge = getStatusBadge(order.status);
              return (
                <tr key={order.id}>
                  <td className="font-medium text-primary-600">{order.orderNo}</td>
                  <td>{order.customerName}</td>
                  <td>{formatCurrency(order.totalAmount)}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
                      {badge.icon}
                      {getStatusText(order.status)}
                    </span>
                  </td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openViewModal(order)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(order)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>没有找到匹配的销售订单</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedOrder ? '查看订单详情' : isEditMode ? '编辑订单' : '创建订单'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedOrder ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500">订单号</span>
                    <p className="font-medium">{selectedOrder.orderNo}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">状态</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrder.status).bg} ${getStatusBadge(selectedOrder.status).text}`}>
                      {getStatusBadge(selectedOrder.status).icon}
                      {getStatusText(selectedOrder.status)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500">客户名称</span>
                    <p>{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">联系电话</span>
                    <p>{selectedOrder.customerPhone}</p>
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">订单金额</span>
                  <p className="text-xl font-bold text-primary-600">{formatCurrency(selectedOrder.totalAmount)}</p>
                </div>
                <div>
                  <span className="text-gray-500">订单明细</span>
                  <div className="mt-2 bg-gray-50 rounded-lg p-4">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-gray-500 text-sm">
                          <th>物品名称</th>
                          <th>数量</th>
                          <th>单价</th>
                          <th>小计</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.items.map((item) => (
                          <tr key={item.id} className="border-t">
                            <td>{item.productName}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCurrency(item.unitPrice)}</td>
                            <td>{formatCurrency(item.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedOrder.status === 'pending' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'confirmed')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      确认订单
                    </button>
                  )}
                  {selectedOrder.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'shipped')}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                    >
                      发货
                    </button>
                  )}
                  {selectedOrder.status === 'shipped' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'completed')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      完成订单
                    </button>
                  )}
                  {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      取消订单
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">订单号</label>
                    <input
                      type="text"
                      value={formData.orderNo || ''}
                      onChange={(e) => setFormData({ ...formData, orderNo: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">客户名称</label>
                    <input
                      type="text"
                      value={formData.customerName || ''}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">联系电话</label>
                  <input
                    type="text"
                    value={formData.customerPhone || ''}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-gray-700 font-medium">订单明细</label>
                    <button
                      onClick={addOrderItem}
                      className="flex items-center px-3 py-1 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      添加商品
                    </button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {formData.items && formData.items.length > 0 ? (
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-gray-500 text-sm">
                            <th>物品</th>
                            <th>数量</th>
                            <th>单价</th>
                            <th>小计</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {(formData.items || []).map((item, index) => (
                            <tr key={item.id} className="border-t">
                              <td>
                                <select
                                  value={item.productId}
                                  onChange={(e) => updateOrderItem(index, 'productId', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                  <option value="">请选择物品</option>
                                  {mockInventory.map((inv) => (
                                    <option key={inv.id} value={inv.id}>
                                      {inv.name} ({inv.code})
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => updateOrderItem(index, 'quantity', Number(e.target.value))}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                />
                              </td>
                              <td>{formatCurrency(item.unitPrice)}</td>
                              <td>{formatCurrency(item.amount)}</td>
                              <td>
                                <button
                                  onClick={() => removeOrderItem(index)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-gray-500 text-center py-4">暂无商品</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-gray-500">订单总额：</span>
                  <span className="text-xl font-bold text-primary-600">{formatCurrency(calculateTotal(formData.items || []))}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              {!selectedOrder && (
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  {isEditMode ? '保存修改' : '创建订单'}
                </button>
              )}
              <button
                onClick={closeModal}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;

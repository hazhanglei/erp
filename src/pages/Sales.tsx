import React, { useState } from 'react';
import { mockSalesOrders, mockInventory } from '../data/mockData';
import { formatDate, formatCurrency, generateId, generateOrderNo } from '../utils/helpers';
import { SalesOrder, SalesOrderItem } from '../types';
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

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      orderNo: generateOrderNo(),
      customerName: '',
      customerPhone: '',
      items: [],
      totalAmount: 0,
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

  const handleAddOrderItem = () => {
    const newItem: SalesOrderItem = {
      id: generateId(),
      productId: '',
      productName: '',
      quantity: 1,
      unitPrice: 0,
      amount: 0,
    };
    setFormData({
      ...formData,
      items: [...(formData.items || []), newItem],
    });
  };

  const handleUpdateOrderItem = (index: number, field: keyof SalesOrderItem, value: string | number) => {
    const items = [...(formData.items || [])];
    items[index] = { ...items[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice') {
      items[index].amount = items[index].quantity * items[index].unitPrice;
    }
    
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    
    setFormData({
      ...formData,
      items,
      totalAmount,
    });
  };

  const handleRemoveOrderItem = (index: number) => {
    const items = formData.items?.filter((_, i) => i !== index) || [];
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    setFormData({
      ...formData,
      items,
      totalAmount,
    });
  };

  const handleSave = () => {
    if (!formData.orderNo || !formData.customerName || !formData.items || formData.items.length === 0) return;

    if (isEditMode) {
      setOrders(orders.map((order) => (order.id === formData.id ? { ...order, ...formData, updatedAt: new Date().toISOString() } as SalesOrder : order)));
    } else {
      const newOrder: SalesOrder = {
        id: generateId(),
        ...(formData as SalesOrder),
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOrders([...orders, newOrder]);
    }
    closeModal();
  };

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus as SalesOrder['status'], updatedAt: new Date().toISOString() } : order)));
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个销售订单吗？')) {
      setOrders(orders.filter((order) => order.id !== id));
    }
  };

  const handleProductSelect = (index: number, productId: string) => {
    const product = mockInventory.find((item) => item.id === productId);
    if (product) {
      handleUpdateOrderItem(index, 'productId', product.id);
      handleUpdateOrderItem(index, 'productName', product.name);
      handleUpdateOrderItem(index, 'unitPrice', product.price);
    }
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
              <th>商品数量</th>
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
                  <td>{order.items.reduce((sum, item) => sum + item.quantity, 0)} 件</td>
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
                    <p className="text-gray-500 text-sm">订单号</p>
                    <p className="font-medium text-lg">{selectedOrder.orderNo}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">状态</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrder.status).bg} ${getStatusBadge(selectedOrder.status).text}`}>
                      {getStatusBadge(selectedOrder.status).icon}
                      {getStatusText(selectedOrder.status)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-sm">客户名称</p>
                    <p>{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">联系电话</p>
                    <p>{selectedOrder.customerPhone}</p>
                  </div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-3">订单商品</p>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 text-sm">商品名称</th>
                        <th className="text-right py-2 text-sm">单价</th>
                        <th className="text-right py-2 text-sm">数量</th>
                        <th className="text-right py-2 text-sm">金额</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="py-2">{item.productName}</td>
                          <td className="text-right py-2">{formatCurrency(item.unitPrice)}</td>
                          <td className="text-right py-2">{item.quantity}</td>
                          <td className="text-right py-2">{formatCurrency(item.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={3} className="text-right font-medium py-2">合计</td>
                        <td className="text-right font-bold py-2">{formatCurrency(selectedOrder.totalAmount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">创建时间: {formatDate(selectedOrder.createdAt)}</span>
                  <span className="text-gray-500">更新时间: {formatDate(selectedOrder.updatedAt)}</span>
                </div>
                <div className="flex gap-2">
                  {selectedOrder.status === 'pending' && (
                    <button
                      onClick={() => { handleUpdateStatus(selectedOrder.id, 'confirmed'); closeModal(); }}
                      className="flex-1 btn-success"
                    >
                      确认订单
                    </button>
                  )}
                  {selectedOrder.status === 'confirmed' && (
                    <button
                      onClick={() => { handleUpdateStatus(selectedOrder.id, 'shipped'); closeModal(); }}
                      className="flex-1 btn-primary"
                    >
                      标记发货
                    </button>
                  )}
                  {selectedOrder.status === 'shipped' && (
                    <button
                      onClick={() => { handleUpdateStatus(selectedOrder.id, 'completed'); closeModal(); }}
                      className="flex-1 btn-success"
                    >
                      完成订单
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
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
                    <label className="block text-gray-700 font-medium mb-2">订单金额</label>
                    <input
                      type="text"
                      value={formatCurrency(formData.totalAmount || 0)}
                      disabled
                      className="input-field bg-gray-100"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">客户名称</label>
                    <input
                      type="text"
                      value={formData.customerName || ''}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="input-field"
                    />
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
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-gray-700 font-medium">订单商品</label>
                    <button
                      onClick={handleAddOrderItem}
                      className="flex items-center px-3 py-1 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      添加商品
                    </button>
                  </div>
                  {formData.items && formData.items.length > 0 ? (
                    <div className="space-y-3">
                      {formData.items.map((item, index) => (
                        <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                          <select
                            value={item.productId}
                            onChange={(e) => handleProductSelect(index, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="">选择商品</option>
                            {mockInventory.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name} ({product.code}) - {formatCurrency(product.price)}/{product.unit}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateOrderItem(index, 'quantity', Number(e.target.value))}
                            className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateOrderItem(index, 'unitPrice', Number(e.target.value))}
                            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                          <span className="w-24 flex items-center justify-center font-medium">{formatCurrency(item.amount)}</span>
                          <button
                            onClick={() => handleRemoveOrderItem(index)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>点击"添加商品"按钮添加订单商品</p>
                    </div>
                  )}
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

import React, { useState } from 'react';
import { mockProductionOrders, mockBOMs } from '../data/mockData';
import { formatDate, generateId, generateOrderNo } from '../utils/helpers';
import type { ProductionOrder } from '../types';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Factory,
  Clock,
  Play,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const Production: React.FC = () => {
  const [orders, setOrders] = useState<ProductionOrder[]>(mockProductionOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<ProductionOrder>>({});
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-4 h-4" /> },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <Play className="w-4 h-4" /> },
      completed: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-4 h-4" /> },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="w-4 h-4" /> },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: null };
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      pending: '待开始',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消',
    };
    return texts[status] || status;
  };

  const openAddModal = () => {
    setIsEditMode(false);
    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 7);
    setFormData({
      orderNo: generateOrderNo('PO'),
      bomId: '',
      productName: '',
      quantity: 1,
      startDate: today.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (order: ProductionOrder) => {
    setIsEditMode(true);
    setFormData(order);
    setIsModalOpen(true);
  };

  const openViewModal = (order: ProductionOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
    setFormData({});
  };

  const handleBOMChange = (bomId: string) => {
    const bom = mockBOMs.find((b) => b.id === bomId);
    if (bom) {
      setFormData({ ...formData, bomId, productName: bom.productName });
    }
  };

  const handleSave = () => {
    if (!formData.orderNo || !formData.bomId || !formData.productName) return;

    if (isEditMode) {
      const orderId = formData.id;
      const { id, ...rest } = formData;
      setOrders(orders.map((order) => (order.id === orderId ? { ...order, ...rest, id: orderId, updatedAt: new Date().toISOString() } as ProductionOrder : order)));
    } else {
      const newOrder: ProductionOrder = {
        id: generateId(),
        orderNo: formData.orderNo || '',
        bomId: formData.bomId || '',
        productName: formData.productName || '',
        quantity: formData.quantity || 1,
        status: 'pending',
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        endDate: formData.endDate || new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOrders([...orders, newOrder]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个生产订单吗？')) {
      setOrders(orders.filter((order) => order.id !== id));
    }
  };

  const handleStatusChange = (id: string, status: string) => {
    setOrders(orders.map((order) => (order.id === id ? { ...order, status, updatedAt: new Date().toISOString() } as ProductionOrder : order)));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">生产管理</h1>
          <p className="text-gray-500 mt-1">管理生产订单信息</p>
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
              placeholder="搜索订单号或产品名称..."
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
            <option value="pending">待开始</option>
            <option value="in_progress">进行中</option>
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
              <th>产品名称</th>
              <th>生产数量</th>
              <th>计划日期</th>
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
                  <td>{order.productName}</td>
                  <td>{order.quantity}</td>
                  <td>{order.startDate} ~ {order.endDate}</td>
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
            <Factory className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>没有找到匹配的生产订单</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedOrder ? '查看订单详情' : isEditMode ? '编辑订单' : '创建生产订单'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedOrder ? (
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">订单号</span>
                  <span className="font-medium">{selectedOrder.orderNo}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">产品名称</span>
                  <span className="font-medium">{selectedOrder.productName}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">生产数量</span>
                  <span>{selectedOrder.quantity}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">计划日期</span>
                  <span>{selectedOrder.startDate} ~ {selectedOrder.endDate}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">状态</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedOrder.status).bg} ${getStatusBadge(selectedOrder.status).text}`}>
                    {getStatusBadge(selectedOrder.status).icon}
                    {getStatusText(selectedOrder.status)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">创建时间</span>
                  <span>{formatDate(selectedOrder.createdAt)}</span>
                </div>
                <div className="flex gap-2">
                  {selectedOrder.status === 'pending' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'in_progress')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      开始生产
                    </button>
                  )}
                  {selectedOrder.status === 'in_progress' && (
                    <button
                      onClick={() => handleStatusChange(selectedOrder.id, 'completed')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      完成生产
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
                  <label className="block text-gray-700 font-medium mb-2">选择BOM</label>
                  <select
                    value={formData.bomId || ''}
                    onChange={(e) => handleBOMChange(e.target.value)}
                    className="input-field"
                  >
                    <option value="">请选择BOM</option>
                    {mockBOMs.filter((b) => b.status === 'active').map((bom) => (
                      <option key={bom.id} value={bom.id}>
                        {bom.code} - {bom.productName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">产品名称</label>
                  <input
                    type="text"
                    value={formData.productName || ''}
                    readOnly
                    className="input-field bg-gray-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">生产数量</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.quantity || ''}
                      onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">计划开始日期</label>
                    <input
                      type="date"
                      value={formData.startDate || ''}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">计划结束日期</label>
                  <input
                    type="date"
                    value={formData.endDate || ''}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="input-field"
                  />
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

export default Production;

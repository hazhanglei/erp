import React, { useState } from 'react';
import { mockInventory } from '../data/mockData';
import { formatDate, formatCurrency, generateId } from '../utils/helpers';
import type { InventoryItem } from '../types';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Package,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const Inventory: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>(mockInventory);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<InventoryItem>>({});
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
      in_stock: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-4 h-4" /> },
      low_stock: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <AlertTriangle className="w-4 h-4" /> },
      out_of_stock: { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="w-4 h-4" /> },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: null };
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      in_stock: '库存充足',
      low_stock: '库存不足',
      out_of_stock: '已缺货',
    };
    return texts[status] || status;
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      code: `INV${String(items.length + 1).padStart(3, '0')}`,
      name: '',
      category: '',
      unit: '',
      quantity: 0,
      minQuantity: 0,
      maxQuantity: 0,
      price: 0,
      location: '',
      supplier: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setIsEditMode(true);
    setFormData(item);
    setIsModalOpen(true);
  };

  const openViewModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
    setFormData({});
  };

  const handleSave = () => {
    if (!formData.name || !formData.code) return;

    if (isEditMode) {
      const itemId = formData.id;
      const { id, ...rest } = formData;
      setItems(items.map((item) => (item.id === itemId ? { ...item, ...rest, id: itemId, updatedAt: new Date().toISOString() } as InventoryItem : item)));
    } else {
      const newItem: InventoryItem = {
        id: generateId(),
        code: formData.code || '',
        name: formData.name || '',
        category: formData.category || '',
        unit: formData.unit || '',
        quantity: formData.quantity || 0,
        minQuantity: formData.minQuantity || 0,
        maxQuantity: formData.maxQuantity || 0,
        price: formData.price || 0,
        location: formData.location || '',
        supplier: formData.supplier || '',
        status: 'in_stock',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      newItem.status = newItem.quantity === 0 ? 'out_of_stock' : newItem.quantity < newItem.minQuantity ? 'low_stock' : 'in_stock';
      setItems([...items, newItem]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个库存物品吗？')) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">存货管理</h1>
          <p className="text-gray-500 mt-1">管理库存物品信息</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加物品
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索物品编码、名称或分类..."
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
            <option value="in_stock">库存充足</option>
            <option value="low_stock">库存不足</option>
            <option value="out_of_stock">已缺货</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>物品编码</th>
              <th>物品名称</th>
              <th>分类</th>
              <th>库存数量</th>
              <th>单价</th>
              <th>库存位置</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <tr key={item.id}>
                  <td className="font-medium text-primary-600">{item.code}</td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.quantity} {item.unit}</td>
                  <td>{formatCurrency(item.price)}</td>
                  <td>{item.location}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
                      {badge.icon}
                      {getStatusText(item.status)}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openViewModal(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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
        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>没有找到匹配的库存物品</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedItem ? '查看物品详情' : isEditMode ? '编辑物品' : '添加物品'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedItem ? (
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">物品编码</span>
                  <span className="font-medium">{selectedItem.code}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">物品名称</span>
                  <span className="font-medium">{selectedItem.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">分类</span>
                  <span>{selectedItem.category}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">单位</span>
                  <span>{selectedItem.unit}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">库存数量</span>
                  <span>{selectedItem.quantity}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">最低库存</span>
                  <span>{selectedItem.minQuantity}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">最高库存</span>
                  <span>{selectedItem.maxQuantity}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">单价</span>
                  <span>{formatCurrency(selectedItem.price)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">库存位置</span>
                  <span>{selectedItem.location}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">供应商</span>
                  <span>{selectedItem.supplier}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">状态</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedItem.status).bg} ${getStatusBadge(selectedItem.status).text}`}>
                    {getStatusText(selectedItem.status)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">创建时间</span>
                  <span>{formatDate(selectedItem.createdAt)}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">物品编码</label>
                  <input
                    type="text"
                    value={formData.code || ''}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">物品名称</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">分类</label>
                    <select
                      value={formData.category || ''}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field"
                    >
                      <option value="">请选择分类</option>
                      <option value="原材料">原材料</option>
                      <option value="半成品">半成品</option>
                      <option value="成品">成品</option>
                      <option value="辅料">辅料</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">单位</label>
                    <input
                      type="text"
                      value={formData.unit || ''}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">库存数量</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.quantity || ''}
                      onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">最低库存</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minQuantity || ''}
                      onChange={(e) => setFormData({ ...formData, minQuantity: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">最高库存</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.maxQuantity || ''}
                      onChange={(e) => setFormData({ ...formData, maxQuantity: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">单价</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price || ''}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">库存位置</label>
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">供应商</label>
                  <input
                    type="text"
                    value={formData.supplier || ''}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              {!selectedItem && (
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  {isEditMode ? '保存修改' : '添加物品'}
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

export default Inventory;

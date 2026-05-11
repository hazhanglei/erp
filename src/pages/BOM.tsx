import React, { useState } from 'react';
import { mockBOMs, mockInventory } from '../data/mockData';
import { formatDate, formatCurrency, generateId } from '../utils/helpers';
import type { BOM, BOMItem } from '../types';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Layers,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const BOMManagement: React.FC = () => {
  const [boms, setBoms] = useState<BOM[]>(mockBOMs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBOM, setSelectedBOM] = useState<BOM | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<BOM>>({ items: [] });

  const filteredBOMs = boms.filter((bom) => {
    return (
      bom.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bom.productName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
      active: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-4 h-4" /> },
      inactive: { bg: 'bg-gray-100', text: 'text-gray-800', icon: <XCircle className="w-4 h-4" /> },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: null };
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      active: '启用',
      inactive: '禁用',
    };
    return texts[status] || status;
  };

  const openAddModal = () => {
    setIsEditMode(false);
    const maxCode = Math.max(...boms.map((b) => parseInt(b.code.replace('BOM', '')) || 0), 0);
    setFormData({
      code: `BOM${String(maxCode + 1).padStart(3, '0')}`,
      productName: '',
      version: '1.0',
      items: [],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (bom: BOM) => {
    setIsEditMode(true);
    setFormData(bom);
    setIsModalOpen(true);
  };

  const openViewModal = (bom: BOM) => {
    setSelectedBOM(bom);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBOM(null);
    setFormData({ items: [] });
  };

  const addBOMItem = () => {
    const newItem: BOMItem = {
      id: generateId(),
      materialId: '',
      materialName: '',
      quantity: 1,
      unit: '',
      cost: 0,
    };
    setFormData({ ...formData, items: [...(formData.items || []), newItem] });
  };

  const updateBOMItem = (index: number, field: keyof BOMItem, value: string | number) => {
    const items = [...(formData.items || [])];
    items[index] = { ...items[index], [field]: value };
    if (field === 'materialId') {
      const inventoryItem = mockInventory.find((item) => item.id === value);
      if (inventoryItem) {
        items[index].materialName = inventoryItem.name;
        items[index].unit = inventoryItem.unit;
        items[index].cost = inventoryItem.price;
      }
    }
    setFormData({ ...formData, items });
  };

  const removeBOMItem = (index: number) => {
    const items = (formData.items || []).filter((_, i) => i !== index);
    setFormData({ ...formData, items });
  };

  const calculateTotalCost = (items: BOMItem[]) => {
    return items.reduce((sum, item) => sum + item.cost * item.quantity, 0);
  };

  const handleSave = () => {
    if (!formData.code || !formData.productName) return;
    if (!formData.items || formData.items.length === 0) return;

    if (isEditMode) {
      const bomId = formData.id;
      const { id, ...rest } = formData;
      setBoms(boms.map((bom) => (bom.id === bomId ? { ...bom, ...rest, id: bomId, updatedAt: new Date().toISOString() } as BOM : bom)));
    } else {
      const newBOM: BOM = {
        id: generateId(),
        code: formData.code || '',
        productName: formData.productName || '',
        version: formData.version || '1.0',
        items: formData.items || [],
        totalCost: calculateTotalCost(formData.items || []),
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setBoms([...boms, newBOM]);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个BOM吗？')) {
      setBoms(boms.filter((bom) => bom.id !== id));
    }
  };

  const toggleStatus = (id: string) => {
    setBoms(boms.map((bom) => (bom.id === id ? { ...bom, status: bom.status === 'active' ? 'inactive' : 'active', updatedAt: new Date().toISOString() } as BOM : bom)));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">BOM管理</h1>
          <p className="text-gray-500 mt-1">管理产品物料清单</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          创建BOM
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索BOM编码或产品名称..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>BOM编码</th>
              <th>产品名称</th>
              <th>版本</th>
              <th>物料数量</th>
              <th>总成本</th>
              <th>状态</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredBOMs.map((bom) => {
              const badge = getStatusBadge(bom.status);
              return (
                <tr key={bom.id}>
                  <td className="font-medium text-primary-600">{bom.code}</td>
                  <td>{bom.productName}</td>
                  <td>{bom.version}</td>
                  <td>{bom.items.length} 种</td>
                  <td>{formatCurrency(bom.totalCost)}</td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
                      {badge.icon}
                      {getStatusText(bom.status)}
                    </span>
                  </td>
                  <td>{formatDate(bom.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openViewModal(bom)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(bom)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(bom.id)}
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
        {filteredBOMs.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Layers className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>没有找到匹配的BOM</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedBOM ? '查看BOM详情' : isEditMode ? '编辑BOM' : '创建BOM'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedBOM ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500">BOM编码</span>
                    <p className="font-medium">{selectedBOM.code}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">状态</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedBOM.status).bg} ${getStatusBadge(selectedBOM.status).text}`}>
                      {getStatusBadge(selectedBOM.status).icon}
                      {getStatusText(selectedBOM.status)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500">产品名称</span>
                    <p>{selectedBOM.productName}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">版本</span>
                    <p>{selectedBOM.version}</p>
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">总成本</span>
                  <p className="text-xl font-bold text-primary-600">{formatCurrency(selectedBOM.totalCost)}</p>
                </div>
                <div>
                  <span className="text-gray-500">物料清单</span>
                  <div className="mt-2 bg-gray-50 rounded-lg p-4">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-gray-500 text-sm">
                          <th>物料名称</th>
                          <th>数量</th>
                          <th>单位</th>
                          <th>成本</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedBOM.items.map((item) => (
                          <tr key={item.id} className="border-t">
                            <td>{item.materialName}</td>
                            <td>{item.quantity}</td>
                            <td>{item.unit}</td>
                            <td>{formatCurrency(item.cost)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <button
                  onClick={() => toggleStatus(selectedBOM.id)}
                  className={`px-4 py-2 rounded-lg transition ${selectedBOM.status === 'active' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
                >
                  {selectedBOM.status === 'active' ? '禁用BOM' : '启用BOM'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">BOM编码</label>
                    <input
                      type="text"
                      value={formData.code || ''}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">产品名称</label>
                    <input
                      type="text"
                      value={formData.productName || ''}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">版本</label>
                  <input
                    type="text"
                    value={formData.version || ''}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-gray-700 font-medium">物料清单</label>
                    <button
                      onClick={addBOMItem}
                      className="flex items-center px-3 py-1 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      添加物料
                    </button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {formData.items && formData.items.length > 0 ? (
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-gray-500 text-sm">
                            <th>物料</th>
                            <th>数量</th>
                            <th>单位</th>
                            <th>成本</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {(formData.items || []).map((item, index) => (
                            <tr key={item.id} className="border-t">
                              <td>
                                <select
                                  value={item.materialId}
                                  onChange={(e) => updateBOMItem(index, 'materialId', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                  <option value="">请选择物料</option>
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
                                  onChange={(e) => updateBOMItem(index, 'quantity', Number(e.target.value))}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                />
                              </td>
                              <td>{item.unit}</td>
                              <td>{formatCurrency(item.cost)}</td>
                              <td>
                                <button
                                  onClick={() => removeBOMItem(index)}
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
                      <p className="text-gray-500 text-center py-4">暂无物料</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-gray-500">总成本：</span>
                  <span className="text-xl font-bold text-primary-600">{formatCurrency(calculateTotalCost(formData.items || []))}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              {!selectedBOM && (
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  {isEditMode ? '保存修改' : '创建BOM'}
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

export default BOMManagement;

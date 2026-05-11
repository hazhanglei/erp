import React, { useState } from 'react';
import { mockBOMs, mockInventory } from '../data/mockData';
import { formatDate, formatCurrency, generateId } from '../utils/helpers';
import { BOM, BOMItem } from '../types';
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

const BOM: React.FC = () => {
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
    const maxCode = Math.max(...boms.map((b) => parseInt(b.code.replace('BOM', ''))), 0);
    setFormData({
      code: `BOM${String(maxCode + 1).padStart(3, '0')}`,
      productName: '',
      version: 'V1.0',
      items: [],
      totalCost: 0,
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

  const handleAddBOMItem = () => {
    const newItem: BOMItem = {
      id: generateId(),
      materialId: '',
      materialName: '',
      quantity: 1,
      unit: '',
      cost: 0,
    };
    setFormData({
      ...formData,
      items: [...(formData.items || []), newItem],
    });
  };

  const handleUpdateBOMItem = (index: number, field: keyof BOMItem, value: string | number) => {
    const items = [...(formData.items || [])];
    items[index] = { ...items[index], [field]: value };
    
    if (field === 'quantity' || field === 'cost') {
      items[index].cost = (items[index].quantity * (mockInventory.find(i => i.id === items[index].materialId)?.price || 0));
    }
    
    const totalCost = items.reduce((sum, item) => sum + item.cost, 0);
    
    setFormData({
      ...formData,
      items,
      totalCost,
    });
  };

  const handleRemoveBOMItem = (index: number) => {
    const items = formData.items?.filter((_, i) => i !== index) || [];
    const totalCost = items.reduce((sum, item) => sum + item.cost, 0);
    setFormData({
      ...formData,
      items,
      totalCost,
    });
  };

  const handleMaterialSelect = (index: number, materialId: string) => {
    const material = mockInventory.find((item) => item.id === materialId);
    if (material) {
      handleUpdateBOMItem(index, 'materialId', material.id);
      handleUpdateBOMItem(index, 'materialName', material.name);
      handleUpdateBOMItem(index, 'unit', material.unit);
      const items = [...(formData.items || [])];
      items[index] = { ...items[index], materialId: material.id, materialName: material.name, unit: material.unit };
      items[index].cost = items[index].quantity * material.price;
      const totalCost = items.reduce((sum, item) => sum + item.cost, 0);
      setFormData({ ...formData, items, totalCost });
    }
  };

  const handleSave = () => {
    if (!formData.code || !formData.productName || !formData.items || formData.items.length === 0) return;

    if (isEditMode) {
      setBoms(boms.map((bom) => (bom.id === formData.id ? { ...bom, ...formData, updatedAt: new Date().toISOString() } as BOM : bom)));
    } else {
      const newBOM: BOM = {
        id: generateId(),
        ...(formData as BOM),
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setBoms([...boms, newBOM]);
    }
    closeModal();
  };

  const handleToggleStatus = (bomId: string) => {
    setBoms(boms.map((bom) => (bom.id === bomId ? { ...bom, status: bom.status === 'active' ? 'inactive' : 'active', updatedAt: new Date().toISOString() } : bom)));
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个 BOM 吗？')) {
      setBoms(boms.filter((bom) => bom.id !== id));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">BOM 管理</h1>
          <p className="text-gray-500 mt-1">管理产品物料清单</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          创建 BOM
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索 BOM 编码或产品名称..."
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
              <th>BOM 编码</th>
              <th>产品名称</th>
              <th>版本</th>
              <th>物料数量</th>
              <th>总成本</th>
              <th>状态</th>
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
                  <td>{bom.items.length} 项</td>
                  <td>{formatCurrency(bom.totalCost)}</td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(bom.id)}
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text} hover:opacity-80 transition`}
                    >
                      {badge.icon}
                      {getStatusText(bom.status)}
                    </button>
                  </td>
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
            <p>没有找到匹配的 BOM</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedBOM ? '查看 BOM 详情' : isEditMode ? '编辑 BOM' : '创建 BOM'}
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
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-gray-500 text-sm">BOM 编码</p>
                    <p className="font-medium text-lg">{selectedBOM.code}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">产品名称</p>
                    <p className="font-medium">{selectedBOM.productName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">版本</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedBOM.status).bg} ${getStatusBadge(selectedBOM.status).text}`}>
                      {getStatusBadge(selectedBOM.status).icon}
                      {selectedBOM.version}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-3">物料清单</p>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 text-sm">物料名称</th>
                        <th className="text-right py-2 text-sm">单位</th>
                        <th className="text-right py-2 text-sm">数量</th>
                        <th className="text-right py-2 text-sm">单价</th>
                        <th className="text-right py-2 text-sm">成本</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedBOM.items.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="py-2">{item.materialName}</td>
                          <td className="text-right py-2">{item.unit}</td>
                          <td className="text-right py-2">{item.quantity}</td>
                          <td className="text-right py-2">{formatCurrency(item.cost / item.quantity || 0)}</td>
                          <td className="text-right py-2">{formatCurrency(item.cost)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={4} className="text-right font-medium py-2">总成本</td>
                        <td className="text-right font-bold py-2">{formatCurrency(selectedBOM.totalCost)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">创建时间: {formatDate(selectedBOM.createdAt)}</span>
                  <span className="text-gray-500">更新时间: {formatDate(selectedBOM.updatedAt)}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">BOM 编码</label>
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
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">版本</label>
                    <input
                      type="text"
                      value={formData.version || ''}
                      onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-gray-700 font-medium mb-2">总成本: {formatCurrency(formData.totalCost || 0)}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-gray-700 font-medium">物料清单</label>
                    <button
                      onClick={handleAddBOMItem}
                      className="flex items-center px-3 py-1 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      添加物料
                    </button>
                  </div>
                  {formData.items && formData.items.length > 0 ? (
                    <div className="space-y-3">
                      {formData.items.map((item, index) => (
                        <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                          <select
                            value={item.materialId}
                            onChange={(e) => handleMaterialSelect(index, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="">选择物料</option>
                            {mockInventory.map((material) => (
                              <option key={material.id} value={material.id}>
                                {material.name} ({material.code}) - {formatCurrency(material.price)}/{material.unit}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => handleUpdateBOMItem(index, 'quantity', Number(e.target.value))}
                            className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                          <span className="w-16 flex items-center justify-center">{item.unit}</span>
                          <span className="w-28 flex items-center justify-center">{formatCurrency(item.cost)}</span>
                          <button
                            onClick={() => handleRemoveBOMItem(index)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                      <Layers className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>点击"添加物料"按钮添加 BOM 物料</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              {!selectedBOM && (
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  {isEditMode ? '保存修改' : '创建 BOM'}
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

export default BOM;

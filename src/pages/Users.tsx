import React, { useState } from 'react';
import { mockUsers } from '../data/mockData';
import { formatDate, generateId } from '../utils/helpers';
import { User, Role } from '../types';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Users,
  CheckCircle,
  XCircle,
  UserCheck,
} from 'lucide-react';

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [filterRole, setFilterRole] = useState<string>('all');

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.realName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesFilter;
  });

  const getRoleText = (role: Role) => {
    const texts: { [key in Role]: string } = {
      admin: '管理员',
      inventory: '库存管理员',
      sales: '销售经理',
      production: '生产主管',
      user: '普通用户',
    };
    return texts[role];
  };

  const getRoleColor = (role: Role) => {
    const colors: { [key in Role]: string } = {
      admin: 'bg-red-100 text-red-800',
      inventory: 'bg-blue-100 text-blue-800',
      sales: 'bg-green-100 text-green-800',
      production: 'bg-purple-100 text-purple-800',
      user: 'bg-gray-100 text-gray-800',
    };
    return colors[role];
  };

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
    setFormData({
      username: '',
      password: '',
      realName: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setIsEditMode(true);
    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password;
    setFormData(userWithoutPassword);
    setIsModalOpen(true);
  };

  const openViewModal = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
    setFormData({});
  };

  const handleSave = () => {
    if (!formData.username || !formData.realName) return;

    if (isEditMode) {
      setUsers(users.map((user) => (user.id === formData.id ? { ...user, ...formData, updatedAt: new Date().toISOString() } as User : user)));
    } else {
      const newUser: User = {
        id: generateId(),
        ...(formData as User),
        password: formData.password || '123456',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setUsers([...users, newUser]);
    }
    closeModal();
  };

  const handleToggleStatus = (userId: string) => {
    setUsers(users.map((user) => (user.id === userId ? { ...user, status: user.status === 'active' ? 'inactive' : 'active', updatedAt: new Date().toISOString() } : user)));
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个用户吗？')) {
      setUsers(users.filter((user) => user.id !== id));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">用户管理</h1>
          <p className="text-gray-500 mt-1">管理系统用户和权限</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加用户
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索用户名、姓名或邮箱..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">全部角色</option>
            <option value="admin">管理员</option>
            <option value="inventory">库存管理员</option>
            <option value="sales">销售经理</option>
            <option value="production">生产主管</option>
            <option value="user">普通用户</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>用户名</th>
              <th>姓名</th>
              <th>邮箱</th>
              <th>电话</th>
              <th>角色</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => {
              const badge = getStatusBadge(user.status);
              return (
                <tr key={user.id}>
                  <td className="font-medium text-primary-600">{user.username}</td>
                  <td>{user.realName}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {getRoleText(user.role)}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(user.id)}
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text} hover:opacity-80 transition`}
                    >
                      {badge.icon}
                      {getStatusText(user.status)}
                    </button>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openViewModal(user)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(user)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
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
        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>没有找到匹配的用户</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedUser ? '查看用户详情' : isEditMode ? '编辑用户' : '添加用户'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedUser ? (
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">用户名</span>
                  <span className="font-medium">{selectedUser.username}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">姓名</span>
                  <span>{selectedUser.realName}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">邮箱</span>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">电话</span>
                  <span>{selectedUser.phone}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">角色</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(selectedUser.role)}`}>
                    {getRoleText(selectedUser.role)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">状态</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedUser.status).bg} ${getStatusBadge(selectedUser.status).text}`}>
                    {getStatusBadge(selectedUser.status).icon}
                    {getStatusText(selectedUser.status)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">创建时间</span>
                  <span>{formatDate(selectedUser.createdAt)}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">用户名</label>
                  <input
                    type="text"
                    value={formData.username || ''}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="input-field"
                  />
                </div>
                {!isEditMode && (
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">密码</label>
                    <input
                      type="password"
                      value={formData.password || ''}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="不填写则默认为 123456"
                      className="input-field"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-gray-700 font-medium mb-2">姓名</label>
                  <input
                    type="text"
                    value={formData.realName || ''}
                    onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">邮箱</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">电话</label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">角色</label>
                  <select
                    value={formData.role || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                    className="input-field"
                  >
                    <option value="admin">管理员</option>
                    <option value="inventory">库存管理员</option>
                    <option value="sales">销售经理</option>
                    <option value="production">生产主管</option>
                    <option value="user">普通用户</option>
                  </select>
                </div>
                {isEditMode && (
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">状态</label>
                    <select
                      value={formData.status || ''}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                      className="input-field"
                    >
                      <option value="active">启用</option>
                      <option value="inactive">禁用</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              {!selectedUser && (
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  {isEditMode ? '保存修改' : '添加用户'}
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

export default Users;

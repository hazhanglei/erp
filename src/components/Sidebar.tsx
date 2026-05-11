import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sidebarItems } from '../data/mockData';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Layers,
  Factory,
  Users,
  HardDrive,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const iconMap: { [key: string]: React.FC<{ className?: string }> } = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Layers,
  Factory,
  Users,
  HardDrive,
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { hasPermission, logout, user } = useAuth();
  const [collapsed, setCollapsed] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderIcon = (iconName: string) => {
    const Icon = iconMap[iconName];
    return Icon ? <Icon className="w-5 h-5" /> : null;
  };

  const filteredItems = sidebarItems.filter((item) =>
    item.permissions.some((p) => hasPermission(p))
  );

  return (
    <aside
      className={`bg-slate-800 text-white h-screen flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        {!collapsed && (
          <h1 className="text-lg font-bold text-primary-400">ERP 系统</h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-slate-700 rounded-lg transition"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {filteredItems.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center px-3 py-2.5 rounded-lg transition ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              {Icon && <Icon className="w-5 h-5 mr-3 flex-shrink-0" />}
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-700 transition"
        >
          <LogOut className="w-5 h-5 mr-3" />
          {!collapsed && <span>退出登录</span>}
        </button>
        {!collapsed && user && (
          <div className="mt-4 text-sm text-slate-400">
            <p>当前用户: {user.realName}</p>
            <p className="text-xs">{user.role === 'admin' ? '管理员' : 
               user.role === 'inventory' ? '库存管理员' :
               user.role === 'sales' ? '销售经理' :
               user.role === 'production' ? '生产主管' : '普通用户'}</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

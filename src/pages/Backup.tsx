import React, { useState } from 'react';
import { mockBackupRecords } from '../data/mockData';
import { formatDate, formatFileSize } from '../utils/helpers';
import type { BackupRecord } from '../types';
import {
  Download,
  Upload,
  Trash2,
  RefreshCw,
  HardDrive,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';

const Backup: React.FC = () => {
  const [backups, setBackups] = useState<BackupRecord[]>(mockBackupRecords);
  const [isBackuping, setIsBackuping] = useState(false);
  const [backupType, setBackupType] = useState<'full' | 'incremental'>('full');
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
      success: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="w-4 h-4" /> },
      failed: { bg: 'bg-red-100', text: 'text-red-800', icon: <AlertCircle className="w-4 h-4" /> },
    };
    return badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: null };
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      success: '成功',
      failed: '失败',
    };
    return texts[status] || status;
  };

  const getTypeText = (type: string) => {
    const texts: { [key: string]: string } = {
      full: '完整备份',
      incremental: '增量备份',
    };
    return texts[type] || type;
  };

  const handleCreateBackup = async () => {
    setIsBackuping(true);
    setMessage('');
    
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const now = new Date();
    const newBackup: BackupRecord = {
      id: Date.now().toString(),
      fileName: `backup_${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}_${backupType}.zip`,
      size: Math.floor(Math.random() * 1000000) + 1000000,
      type: backupType,
      status: 'success',
      createdAt: now.toISOString(),
    };
    
    setBackups([newBackup, ...backups]);
    setIsBackuping(false);
    setMessage(`成功创建${getTypeText(backupType)}`);
    setMessageType('success');
    
    setTimeout(() => setMessage(''), 3000);
  };

  const handleRestore = () => {
    if (!restoreFile) {
      setMessage('请选择要恢复的备份文件');
      setMessageType('error');
      return;
    }
    
    setMessage(`正在恢复备份: ${restoreFile.name}`);
    setMessageType('success');
    
    setTimeout(() => {
      setMessage('备份恢复成功');
      setShowRestoreModal(false);
      setRestoreFile(null);
      setTimeout(() => setMessage(''), 3000);
    }, 2000);
  };

  const handleDownload = (backup: BackupRecord) => {
    const blob = new Blob([JSON.stringify({ 
      backup: backup,
      data: 'ERP系统备份数据' 
    }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backup.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个备份文件吗？')) {
      setBackups(backups.filter((b) => b.id !== id));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">数据备份</h1>
          <p className="text-gray-500 mt-1">管理系统数据的备份和恢复</p>
        </div>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center ${messageType === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {messageType === 'success' ? <CheckCircle className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">创建备份</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">备份类型</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="backupType"
                    value="full"
                    checked={backupType === 'full'}
                    onChange={(e) => setBackupType(e.target.value as 'full' | 'incremental')}
                    className="mr-2"
                  />
                  <span>完整备份</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="backupType"
                    value="incremental"
                    checked={backupType === 'incremental'}
                    onChange={(e) => setBackupType(e.target.value as 'full' | 'incremental')}
                    className="mr-2"
                  />
                  <span>增量备份</span>
                </label>
              </div>
            </div>
            <button
              onClick={handleCreateBackup}
              disabled={isBackuping}
              className={`w-full flex items-center justify-center px-4 py-3 rounded-lg font-medium transition ${
                isBackuping 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {isBackuping ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  备份中...
                </>
              ) : (
                <>
                  <HardDrive className="w-5 h-5 mr-2" />
                  创建备份
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">恢复备份</h2>
          <div className="space-y-4">
            <button
              onClick={() => setShowRestoreModal(true)}
              className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition"
            >
              <Upload className="w-5 h-5 mr-2" />
              从文件恢复
            </button>
            <p className="text-sm text-gray-500 text-center">
              点击按钮选择备份文件进行恢复操作
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">备份历史</h2>
        </div>
        <div className="divide-y">
          {backups.length > 0 ? (
            backups.map((backup) => {
              const badge = getStatusBadge(backup.status);
              return (
                <div key={backup.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
                      <HardDrive className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{backup.fileName}</p>
                      <p className="text-sm text-gray-500 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatDate(backup.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
                      {getStatusText(backup.status)}
                    </span>
                    <span className="text-sm text-gray-500">{getTypeText(backup.type)}</span>
                    <span className="text-sm text-gray-500">{formatFileSize(backup.size)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(backup)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="下载备份"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(backup.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="删除备份"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-gray-500">
              <HardDrive className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>暂无备份记录</p>
            </div>
          )}
        </div>
      </div>

      {showRestoreModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">恢复备份</h2>
              <button
                onClick={() => { setShowRestoreModal(false); setRestoreFile(null); }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">选择备份文件</label>
                <input
                  type="file"
                  accept=".zip,.json"
                  onChange={(e) => setRestoreFile(e.target.files?.[0] || null)}
                  className="w-full border border-gray-300 rounded-lg p-2"
                />
              </div>
              {restoreFile && (
                <p className="text-sm text-gray-500">
                  已选择: {restoreFile.name} ({formatFileSize(restoreFile.size)})
                </p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={handleRestore}
                  className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  开始恢复
                </button>
                <button
                  onClick={() => { setShowRestoreModal(false); setRestoreFile(null); }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Backup;

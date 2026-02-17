'use client';

import React, { useState, useEffect } from 'react';
import { User, Search } from 'lucide-react';

interface UserSelectProps {
  tenantId: string;
  value: string;
  onChange: (userId: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

interface UserOption {
  id: string;
  name: string;
  email?: string;
  role: string;
  avatar?: string;
}

export const UserSelect: React.FC<UserSelectProps> = ({
  tenantId,
  value,
  onChange,
  placeholder = "Seleccionar usuario...",
  disabled = false,
}) => {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      // Simular carga de usuarios - En producción sería una API call
      setTimeout(() => {
        const mockUsers: UserOption[] = [
          { id: '1', name: 'Juan Pérez', email: 'juan@negocio.com', role: 'admin' },
          { id: '2', name: 'María García', email: 'maria@negocio.com', role: 'manager' },
          { id: '3', name: 'Carlos Rodríguez', role: 'cashier' },
          { id: '4', name: 'Ana Martínez', email: 'ana@negocio.com', role: 'waiter' },
          { id: '5', name: 'Pedro López', role: 'inventory' },
        ];
        setUsers(mockUsers);
        setFilteredUsers(mockUsers);
        setLoading(false);
      }, 500);
    };
    
    loadUsers();
  }, [tenantId]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const selectedUser = users.find(user => user.id === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full px-4 py-2.5 text-left border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed flex items-center justify-between"
      >
        <div className="flex items-center">
          {selectedUser ? (
            <>
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold mr-3">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">{selectedUser.name}</div>
                <div className="text-xs text-gray-500">{selectedUser.role}</div>
              </div>
            </>
          ) : (
            <span className="text-gray-500">{placeholder}</span>
          )}
        </div>
        <User className="w-4 h-4 text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar usuario..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>
          </div>
          
          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-500">Cargando usuarios...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No se encontraron usuarios
              </div>
            ) : (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    onChange(user.id);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center ${
                    value === user.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold mr-3">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.role}</div>
                    {user.email && (
                      <div className="text-xs text-gray-400">{user.email}</div>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
          
          <div className="p-2 border-t">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Limpiar selección
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSelect;

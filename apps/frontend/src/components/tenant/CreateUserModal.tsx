'use client';

import React, { useState } from 'react';
import { X, User, Mail, Phone, Shield, Key, Eye, EyeOff } from 'lucide-react';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  currentUserRole: string;
}

const roleOptions = [
  { value: 'admin', label: 'Administrador', description: 'Acceso completo excepto propietario', canAssign: ['owner'] },
  { value: 'manager', label: 'Gerente', description: 'Gestión de operaciones diarias', canAssign: ['owner', 'admin'] },
  { value: 'supervisor', label: 'Supervisor', description: 'Supervisión de equipo', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'cashier', label: 'Cajero', description: 'Ventas y caja', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'waiter', label: 'Mesero', description: 'Pedidos y servicio', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'inventory', label: 'Inventario', description: 'Control de stock', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'readonly', label: 'Solo Lectura', description: 'Solo consulta', canAssign: ['owner', 'admin', 'manager'] },
];

export const CreateUserModal: React.FC<CreateUserModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currentUserRole,
}) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    fullName: '',
    role: 'cashier',
    generatePassword: true,
    customPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const availableRoles = roleOptions.filter(role => role.canAssign.includes(currentUserRole));

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'El nombre de usuario es requerido';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Mínimo 3 caracteres';
    }
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'El nombre completo es requerido';
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!formData.generatePassword && formData.customPassword.length < 6) {
      newErrors.customPassword = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData);
      setFormData({
        username: '',
        email: '',
        phone: '',
        fullName: '',
        role: 'cashier',
        generatePassword: true,
        customPassword: '',
      });
    }
  };

  const requiresPin = ['cashier', 'waiter', 'inventory'].includes(formData.role);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="inline-block w-full max-w-lg my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-green-50 to-emerald-50">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Crear Nuevo Usuario
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Agrega un nuevo miembro a tu equipo
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 rounded-lg hover:bg-gray-100 hover:text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <div className="px-6 py-6 space-y-5">
            {/* Nombre de usuario */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 mr-2" />
                Nombre de Usuario *
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '') })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.username ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="ej: juan.perez"
              />
              {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username}</p>}
              <p className="mt-1 text-xs text-gray-500">Solo letras minúsculas, números, puntos y guiones</p>
            </div>

            {/* Nombre completo */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 mr-2" />
                Nombre Completo *
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.fullName ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Juan Pérez García"
              />
              {errors.fullName && <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>}
            </div>

            {/* Email y Teléfono */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 mr-2" />
                  Email (opcional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="email@ejemplo.com"
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>
              
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 mr-2" />
                  Teléfono (opcional)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="+52 555 123 4567"
                />
              </div>
            </div>

            {/* Rol */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Shield className="w-4 h-4 mr-2" />
                Rol del Usuario
              </label>
              <div className="grid grid-cols-2 gap-2">
                {availableRoles.map((role) => (
                  <label
                    key={role.value}
                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.role === role.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="sr-only"
                    />
                    <span className="block text-sm font-medium text-gray-900">{role.label}</span>
                    <span className="block text-xs text-gray-500 mt-1">{role.description}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* PIN Info */}
            {requiresPin && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Key className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-900">PIN de Acceso Rápido</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Se generará un PIN de 4 dígitos para este usuario. 
                      El PIN permite acceso rápido sin necesidad de contraseña en el punto de venta.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Contraseña */}
            <div className="space-y-3">
              <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.generatePassword}
                  onChange={(e) => setFormData({ ...formData, generatePassword: e.target.checked })}
                  className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
                />
                <div className="ml-3">
                  <span className="text-sm font-medium text-gray-900">Generar contraseña automáticamente</span>
                  <p className="text-xs text-gray-500">Se creará una contraseña temporal segura</p>
                </div>
              </label>

              {!formData.generatePassword && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña Personalizada
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.customPassword}
                      onChange={(e) => setFormData({ ...formData, customPassword: e.target.value })}
                      className={`w-full px-4 py-2.5 pr-10 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                        errors.customPassword ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Mínimo 6 caracteres"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.customPassword && <p className="mt-1 text-sm text-red-600">{errors.customPassword}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2.5 text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center"
            >
              <User className="w-4 h-4 mr-2" />
              Crear Usuario
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateUserModal;

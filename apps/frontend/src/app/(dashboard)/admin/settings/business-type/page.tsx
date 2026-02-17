'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useBusinessTypesStore,
  BusinessType,
  BusinessTypeCode,
} from '@/store/business-types-store';
import { useMultiAuthStore } from '@/store/multi-auth-store';

export default function BusinessTypeSettingsPage() {
  const { masterAuth } = useMultiAuthStore();
  const isMasterAdmin = masterAuth.isAuthenticated && masterAuth.user;
  
  const { 
    businessTypes, 
    currentTenantConfig, 
    setBusinessType,
    addBusinessType,
    updateBusinessType,
    deleteBusinessType,
    toggleBusinessTypeActive,
    resetToDefaults,
    clearAllData,
  } = useBusinessTypesStore();
  
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState<BusinessType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '' as BusinessTypeCode,
    description: '',
    icon: '🏪',
    color: '#3B82F6',
    enabledFeatures: [] as string[],
    requiredFeatures: [] as string[],
  });

  const defaultFeatures = [
    { id: 'pos', label: 'Punto de Venta', description: 'Ventas y caja' },
    { id: 'inventory', label: 'Inventario', description: 'Control de stock' },
    { id: 'tables', label: 'Mesas', description: 'Para restaurantes' },
    { id: 'appointments', label: 'Citas', description: 'Para servicios' },
    { id: 'barcode', label: 'Código de Barras', description: 'Escaneo' },
    { id: 'reports', label: 'Reportes', description: 'Estadísticas' },
  ];

  const openCreateModal = () => {
    setEditingType(null);
    setFormData({
      name: '',
      code: 'general' as BusinessTypeCode,
      description: '',
      icon: '🏪',
      color: '#3B82F6',
      enabledFeatures: [],
      requiredFeatures: [],
    });
    setShowModal(true);
  };

  const openEditModal = (type: BusinessType) => {
    setEditingType(type);
    setFormData({
      name: type.name,
      code: type.code,
      description: type.description,
      icon: type.icon,
      color: type.color,
      enabledFeatures: type.enabledFeatures,
      requiredFeatures: type.requiredFeatures,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert('El nombre es requerido');
      return;
    }

    if (editingType) {
      updateBusinessType(editingType.id, {
        ...formData,
        configTemplate: {},
      });
    } else {
      addBusinessType({
        ...formData,
        configTemplate: {},
        isActive: true,
      });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) {
      deleteBusinessType(id);
    }
  };

  const handleResetData = () => {
    if (confirm('¿Restaurar todos los tipos de negocio a los valores predeterminados?')) {
      resetToDefaults();
    }
  };

  const handleClearAll = () => {
    if (confirm('¿ELIMINAR TODOS los datos? Esta acción no se puede deshacer.')) {
      clearAllData();
    }
  };

  // Si no es Master Admin, mostrar vista bloqueada
  if (!isMasterAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <div className="flex items-center gap-4">
              <Link href="/admin/settings" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <span className="text-xl">←</span>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Tipo de Negocio</h1>
                <p className="text-gray-300">Configuración asignada por el administrador</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="bg-white rounded-xl shadow-lg border p-8 text-center">
            <div className="text-6xl mb-4">🔒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuración Bloqueada</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              El tipo de negocio es asignado por el administrador del sistema y no puede ser modificado.
              Esto garantiza la correcta facturación y configuración de tu plan.
            </p>
            
            {currentTenantConfig && (
              <div className="bg-blue-50 rounded-xl p-6 max-w-sm mx-auto">
                <div className="text-4xl mb-2">
                  {businessTypes.find(t => t.code === currentTenantConfig.businessTypeCode)?.icon || '🏪'}
                </div>
                <div className="text-xl font-bold text-blue-900">
                  {businessTypes.find(t => t.code === currentTenantConfig.businessTypeCode)?.name || 'General'}
                </div>
                <div className="text-sm text-blue-700 mt-1">
                  Código: {currentTenantConfig.businessTypeCode}
                </div>
              </div>
            )}
            
            <p className="text-sm text-gray-500 mt-6">
              ¿Necesitas cambiar tu tipo de negocio? Contacta al soporte de NovaPoint.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Solo visible para Master Admin */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/settings" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <span className="text-xl">←</span>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">🔐 Gestión de Tipos de Negocio</h1>
                <p className="text-gray-300">Solo Master Admin - Crear, editar y asignar tipos</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleResetData}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-sm font-medium transition-colors"
              >
                🔄 Restaurar Predeterminados
              </button>
              <button
                onClick={handleClearAll}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors"
              >
                🗑️ Limpiar Todo
              </button>
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
              >
                + Nuevo Tipo de Negocio
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow border">
            <div className="text-3xl font-bold text-blue-600">{businessTypes.length}</div>
            <div className="text-sm text-gray-600">Tipos de Negocio</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow border">
            <div className="text-3xl font-bold text-green-600">
              {businessTypes.filter(t => t.isActive).length}
            </div>
            <div className="text-sm text-gray-600">Activos</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow border">
            <div className="text-3xl font-bold text-purple-600">
              {currentTenantConfig?.businessTypeCode || 'Ninguno'}
            </div>
            <div className="text-sm text-gray-600">Tipo Actual</div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Código</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Features</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {businessTypes.map((type) => (
                <tr key={type.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                        style={{ backgroundColor: type.color + '20', color: type.color }}
                      >
                        {type.icon}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{type.name}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">{type.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="px-2 py-1 bg-gray-100 rounded text-sm">{type.code}</code>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{type.enabledFeatures.length} features</span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleBusinessTypeActive(type.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        type.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {type.isActive ? '✓ Activo' : '✕ Inactivo'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setBusinessType(type.code)}
                        className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                      >
                        Usar
                      </button>
                      <button
                        onClick={() => openEditModal(type)}
                        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(type.id, type.name)}
                        className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {businessTypes.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-900">No hay tipos de negocio</h3>
              <p className="text-gray-500 mb-4">Crea tu primer tipo o restaura los predeterminados</p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={handleResetData}
                  className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200"
                >
                  Restaurar Predeterminados
                </button>
                <button
                  onClick={openCreateModal}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  + Crear Nuevo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
            
            <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-full">
              <div className="px-6 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="text-xl font-bold">
                  {editingType ? 'Editar Tipo de Negocio' : 'Nuevo Tipo de Negocio'}
                </h3>
              </div>

              <div className="px-6 py-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Restaurante"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value as BusinessTypeCode })}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="restaurant"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Descripción del tipo de negocio..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Icono</label>
                    <div className="flex gap-2">
                      <div className="w-12 h-12 border rounded-lg flex items-center justify-center text-2xl">
                        {formData.icon}
                      </div>
                      <input
                        type="text"
                        value={formData.icon}
                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                        className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        maxLength={2}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="w-12 h-12 rounded-lg border cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="flex-1 px-4 py-2 border rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Features</label>
                  <div className="grid grid-cols-2 gap-2">
                    {defaultFeatures.map((feature) => (
                      <label key={feature.id} className="flex items-center p-2 border rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.enabledFeatures.includes(feature.id)}
                          onChange={(e) => {
                            const features = e.target.checked
                              ? [...formData.enabledFeatures, feature.id]
                              : formData.enabledFeatures.filter(f => f !== feature.id);
                            setFormData({ ...formData, enabledFeatures: features });
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span className="ml-2 text-sm">{feature.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="p-4 bg-gray-50 rounded-xl border">
                  <div className="text-sm font-medium text-gray-500 mb-2">Vista Previa</div>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                      style={{ backgroundColor: formData.color + '20', color: formData.color }}
                    >
                      {formData.icon}
                    </div>
                    <div>
                      <div className="font-bold" style={{ color: formData.color }}>
                        {formData.name || 'Nombre del negocio'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formData.description || 'Descripción...'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 bg-white border rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  {editingType ? 'Guardar Cambios' : 'Crear Tipo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

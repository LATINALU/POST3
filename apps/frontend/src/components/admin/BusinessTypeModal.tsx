'use client';

import React, { useState } from 'react';
import { X, Palette, Save, Type, Hash, FileText } from 'lucide-react';

interface BusinessTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: any;
}

export const BusinessTypeModal: React.FC<BusinessTypeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    code: initialData?.code || '',
    description: initialData?.description || '',
    icon: initialData?.icon || '🏢',
    color: initialData?.color || '#3B82F6',
    features: initialData?.features || [],
  });

  const defaultFeatures = [
    { id: 'pos', label: 'Punto de Venta (POS)', description: 'Ventas y caja' },
    { id: 'inventory', label: 'Inventario', description: 'Control de stock' },
    { id: 'tables', label: 'Mesas', description: 'Para restaurantes' },
    { id: 'appointments', label: 'Citas', description: 'Para belleza/salud' },
    { id: 'prescriptions', label: 'Recetas', description: 'Para farmacias' },
    { id: 'services', label: 'Servicios', description: 'Servicios no productos' },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="inline-block w-full max-w-3xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {initialData ? 'Editar Tipo de Negocio' : 'Nuevo Tipo de Negocio'}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Define las características únicas de este tipo de negocio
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
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna Izquierda - Información básica */}
              <div className="space-y-6">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Type className="w-4 h-4 mr-2" />
                    Nombre del Tipo de Negocio
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: Restaurante, Farmacia, Ropa"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Hash className="w-4 h-4 mr-2" />
                    Código Único
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 py-2.5 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-gray-500 text-sm">
                      type_
                    </span>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase() })}
                      className="flex-1 px-4 py-2.5 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="restaurant"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Usado internamente, solo minúsculas y guiones</p>
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <FileText className="w-4 h-4 mr-2" />
                    Descripción
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe las características principales de este tipo de negocio..."
                  />
                </div>
              </div>

              {/* Columna Derecha - Personalización */}
              <div className="space-y-6">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Palette className="w-4 h-4 mr-2" />
                    Personalización Visual
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">Icono</label>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-12 h-12 text-2xl bg-gray-100 rounded-lg border">
                          {formData.icon}
                        </div>
                        <input
                          type="text"
                          value={formData.icon}
                          onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Emoji o texto"
                          maxLength={2}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">Color Principal</label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          className="w-12 h-12 cursor-pointer rounded-lg border border-gray-300"
                        />
                        <div className="flex-1 px-3 py-2 font-mono text-sm bg-gray-50 rounded-lg">
                          {formData.color}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Features Habilitadas por Defecto
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {defaultFeatures.map((feature) => (
                      <label
                        key={feature.id}
                        className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={formData.features.includes(feature.id)}
                          onChange={(e) => {
                            const newFeatures = e.target.checked
                              ? [...formData.features, feature.id]
                              : formData.features.filter((f: string) => f !== feature.id);
                            setFormData({ ...formData, features: newFeatures });
                          }}
                          className="mt-1 h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-900">{feature.label}</span>
                          <p className="text-xs text-gray-500">{feature.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Vista previa */}
            <div className="mt-8 pt-6 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-4">Vista Previa</h4>
              <div className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border">
                <div
                  className="flex items-center justify-center w-16 h-16 text-2xl rounded-xl mr-4"
                  style={{ backgroundColor: formData.color + '20', color: formData.color }}
                >
                  {formData.icon}
                </div>
                <div>
                  <h5 className="font-bold text-lg" style={{ color: formData.color }}>
                    {formData.name || 'Nombre del negocio'}
                  </h5>
                  <p className="text-sm text-gray-600">
                    {formData.description || 'Descripción del tipo de negocio'}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.features.map((featureId: string) => {
                      const feature = defaultFeatures.find(f => f.id === featureId);
                      return feature ? (
                        <span key={featureId} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          {feature.label}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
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
              onClick={() => onSubmit(formData)}
              className="px-5 py-2.5 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {initialData ? 'Actualizar Tipo' : 'Crear Tipo de Negocio'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessTypeModal;

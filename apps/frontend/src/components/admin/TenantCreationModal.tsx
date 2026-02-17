'use client';

import React, { useState, useEffect } from 'react';
import { X, Building, Mail, Lock, User, Globe, Briefcase } from 'lucide-react';

interface TenantCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  businessTypes: Array<{ id: string; name: string; icon: string; color: string }>;
}

function generateTemporaryPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export const TenantCreationModal: React.FC<TenantCreationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  businessTypes,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    legalName: '',
    businessTypeId: '',
    initialEmail: '',
    subdomain: '',
    generateCredentials: true,
  });

  const [availableSubdomain, setAvailableSubdomain] = useState(true);
  const [tempPassword] = useState(generateTemporaryPassword());

  useEffect(() => {
    if (formData.name) {
      const subdomain = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 30);
      setFormData(prev => ({ ...prev, subdomain }));
    }
  }, [formData.name]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="inline-block w-full max-w-2xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Crear Nuevo Negocio
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Configura un nuevo negocio en la plataforma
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
            <div className="space-y-6">
              {/* Información del Negocio */}
              <div className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border">
                <h4 className="flex items-center text-sm font-semibold text-gray-700 mb-4">
                  <Building className="w-4 h-4 mr-2" />
                  Información del Negocio
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre Comercial *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Mi Restaurante"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Razón Social (Opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.legalName}
                      onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Restaurante SA de CV"
                    />
                  </div>
                </div>
              </div>

              {/* Tipo de Negocio */}
              <div className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border">
                <h4 className="flex items-center text-sm font-semibold text-gray-700 mb-4">
                  <Briefcase className="w-4 h-4 mr-2" />
                  Selecciona el Tipo de Negocio
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {businessTypes.map((type) => (
                    <label
                      key={type.id}
                      className={`relative p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        formData.businessTypeId === type.id
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="businessType"
                        value={type.id}
                        checked={formData.businessTypeId === type.id}
                        onChange={(e) => setFormData({ ...formData, businessTypeId: e.target.value })}
                        className="sr-only"
                      />
                      <div className="text-center">
                        <div
                          className="flex items-center justify-center w-12 h-12 text-2xl rounded-lg mx-auto mb-2"
                          style={{ backgroundColor: type.color + '20', color: type.color }}
                        >
                          {type.icon}
                        </div>
                        <span className="block text-sm font-medium text-gray-900">{type.name}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Acceso y Credenciales */}
              <div className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border">
                <h4 className="flex items-center text-sm font-semibold text-gray-700 mb-4">
                  <Globe className="w-4 h-4 mr-2" />
                  Configuración de Acceso
                </h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subdominio Personalizado
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 py-2.5 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 text-gray-500">
                        https://
                      </span>
                      <input
                        type="text"
                        value={formData.subdomain}
                        onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                        className="flex-1 px-4 py-2.5 border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                      <span className="inline-flex items-center px-3 py-2.5 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 text-gray-500">
                        .novapoint.com
                      </span>
                    </div>
                    {!availableSubdomain && (
                      <p className="text-sm text-red-600 mt-2">⚠️ Este subdominio no está disponible</p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 mr-2" />
                      Email del Propietario *
                    </label>
                    <input
                      type="email"
                      value={formData.initialEmail}
                      onChange={(e) => setFormData({ ...formData, initialEmail: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="propietario@ejemplo.com"
                      required
                    />
                  </div>

                  <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.generateCredentials}
                      onChange={(e) => setFormData({ ...formData, generateCredentials: e.target.checked })}
                      className="h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <div className="ml-3">
                      <span className="text-sm font-medium text-gray-900">Generar credenciales automáticas</span>
                      <p className="text-xs text-gray-500">
                        El sistema generará una contraseña temporal que el propietario deberá cambiar en el primer inicio
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Vista previa de credenciales */}
              {formData.generateCredentials && (
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-5 rounded-xl border border-yellow-200">
                  <h4 className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                    <Lock className="w-4 h-4 mr-2" />
                    Credenciales Temporales que se Generarán
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <span className="text-sm font-medium text-gray-700">URL de Acceso:</span>
                        <p className="text-sm text-gray-900 font-mono">
                          https://{formData.subdomain || 'subdominio'}.novapoint.com/login
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                        onClick={() => navigator.clipboard.writeText(`https://${formData.subdomain}.novapoint.com/login`)}
                      >
                        Copiar
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 bg-white rounded-lg border">
                        <span className="text-sm font-medium text-gray-700">Usuario:</span>
                        <p className="text-sm text-gray-900 font-mono">{formData.initialEmail || 'email@ejemplo.com'}</p>
                      </div>
                      <div className="p-3 bg-white rounded-lg border">
                        <span className="text-sm font-medium text-gray-700">Contraseña Temporal:</span>
                        <p className="text-sm text-gray-900 font-mono">
                          {tempPassword}
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3">
                      <p className="text-sm text-yellow-800">
                        ⚠️ <strong>Importante:</strong> Estas credenciales se mostrarán solo una vez al crear el negocio.
                        Recomienda al propietario cambiarlas inmediatamente.
                      </p>
                    </div>
                  </div>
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
              onClick={() => onSubmit({ ...formData, temporaryPassword: tempPassword })}
              disabled={!formData.name || !formData.businessTypeId || !formData.initialEmail}
              className="px-5 py-2.5 text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <User className="w-4 h-4 mr-2" />
              Crear Negocio y Generar Credenciales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantCreationModal;

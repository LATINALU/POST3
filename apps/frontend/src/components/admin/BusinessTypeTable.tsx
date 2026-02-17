'use client';

import React from 'react';
import { Edit2, Trash2, Eye, CheckCircle, XCircle, Briefcase } from 'lucide-react';

interface BusinessType {
  id: string;
  name: string;
  code: string;
  icon: string;
  color: string;
  description: string;
  tenantCount: number;
  isActive: boolean;
  createdAt: string;
}

interface BusinessTypeTableProps {
  businessTypes: BusinessType[];
  onEdit: (type: BusinessType) => void;
  onDelete: (id: string) => void;
  onViewDetails: (type: BusinessType) => void;
}

export const BusinessTypeTable: React.FC<BusinessTypeTableProps> = ({
  businessTypes,
  onEdit,
  onDelete,
  onViewDetails,
}) => {
  return (
    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-xl">
      <div className="min-w-full divide-y divide-gray-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Tipos de Negocio</h2>
                <p className="text-sm text-gray-300">Configura los diferentes tipos de negocios disponibles</p>
              </div>
              <div className="text-sm text-gray-300">
                Total: <span className="font-bold">{businessTypes.length}</span> tipos
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white divide-y divide-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Tipo de Negocio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Código
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Negocios
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Fecha Creación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {businessTypes.map((type) => (
                  <tr 
                    key={type.id} 
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => onViewDetails(type)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-lg mr-3"
                          style={{ backgroundColor: type.color + '20', color: type.color }}
                        >
                          <span className="text-xl">{type.icon}</span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{type.name}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">{type.description}</div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <code className="px-2 py-1 text-xs font-mono bg-gray-100 text-gray-800 rounded">
                        {type.code}
                      </code>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-3">
                          <div 
                            className="h-2.5 rounded-full" 
                            style={{ 
                              width: `${Math.min(type.tenantCount * 10, 100)}%`,
                              backgroundColor: type.color 
                            }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {type.tenantCount}
                        </span>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        type.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {type.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Activo
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactivo
                          </>
                        )}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(type.createdAt).toLocaleDateString()}
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(type);
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(type.id);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetails(type);
                          }}
                          className="p-1.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                          title="Ver detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty state */}
          {businessTypes.length === 0 && (
            <div className="text-center py-12">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
                <Briefcase className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">No hay tipos de negocio</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando tu primer tipo de negocio.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Mostrando <span className="font-medium">{businessTypes.length}</span> tipos de negocio
            </div>
            <div className="text-sm text-gray-700">
              <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs">
                <CheckCircle className="w-3 h-3 mr-1" />
                {businessTypes.filter(t => t.isActive).length} activos
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessTypeTable;

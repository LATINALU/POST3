'use client';

import { useState, useEffect } from 'react';
import { X, Check, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useBusinessTypesStore,
  BusinessType,
  AvailableFeature,
  FeatureCategory,
} from '@/store/business-types-store';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface FeaturesManagerModalProps {
  open: boolean;
  onClose: () => void;
  onSave?: (features: string[]) => void;
}

const categoryLabels: Record<FeatureCategory, { label: string; icon: string }> = {
  restaurant: { label: 'Características de Restaurante', icon: '🍽️' },
  inventory: { label: 'Características de Inventario', icon: '📦' },
  specific: { label: 'Características Específicas', icon: '⚙️' },
  general: { label: 'Características Generales', icon: '📋' },
};

export function FeaturesManagerModal({
  open,
  onClose,
  onSave,
}: FeaturesManagerModalProps) {
  const {
    availableFeatures,
    currentTenantConfig,
    getBusinessType,
    updateTenantFeatures,
  } = useBusinessTypesStore();

  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const businessType = currentTenantConfig
    ? getBusinessType(currentTenantConfig.businessTypeCode)
    : undefined;

  useEffect(() => {
    if (currentTenantConfig) {
      setEnabledFeatures(currentTenantConfig.enabledFeatures);
    }
  }, [currentTenantConfig]);

  if (!open) return null;

  const toggleFeature = (featureCode: string) => {
    if (businessType?.requiredFeatures.includes(featureCode)) {
      toast.error('Esta característica es requerida para este giro');
      return;
    }

    setEnabledFeatures((prev) => {
      if (prev.includes(featureCode)) {
        return prev.filter((f) => f !== featureCode);
      } else {
        return [...prev, featureCode];
      }
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      updateTenantFeatures(enabledFeatures);
      onSave?.(enabledFeatures);
      toast.success('Características actualizadas correctamente');
      onClose();
    } catch (error) {
      toast.error('Error al guardar características');
    } finally {
      setSaving(false);
    }
  };

  // Group features by category
  const featuresByCategory = availableFeatures.reduce((acc, feature) => {
    const category = feature.category || 'general';
    if (!acc[category]) acc[category] = [];
    acc[category].push(feature);
    return acc;
  }, {} as Record<string, AvailableFeature[]>);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Características del Negocio</h3>
            <p className="text-gray-600">
              {businessType?.icon} {businessType?.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Required Features Info */}
          {businessType?.requiredFeatures && businessType.requiredFeatures.length > 0 && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                <Lock className="w-4 h-4 mr-2" />
                Características Requeridas
              </h4>
              <p className="text-sm text-blue-700 mb-3">
                Estas características son necesarias para el funcionamiento básico del giro seleccionado.
              </p>
              <div className="flex flex-wrap gap-2">
                {businessType.requiredFeatures.map((featureCode) => {
                  const feature = availableFeatures.find((f) => f.code === featureCode);
                  return (
                    <div
                      key={featureCode}
                      className="flex items-center px-3 py-2 bg-blue-100 text-blue-800 rounded-lg"
                    >
                      {feature?.icon && <span className="mr-2">{feature.icon}</span>}
                      <span className="font-medium">{feature?.name || featureCode}</span>
                      <Lock className="w-4 h-4 ml-2 text-blue-600" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Features by Category */}
          <div className="space-y-6">
            {(Object.entries(featuresByCategory) as [FeatureCategory, AvailableFeature[]][]).map(
              ([category, features]) => (
                <div key={category} className="border rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="mr-2">{categoryLabels[category]?.icon}</span>
                    {categoryLabels[category]?.label || category}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {features.map((feature) => {
                      const isEnabled = enabledFeatures.includes(feature.code);
                      const isRequired = businessType?.requiredFeatures.includes(feature.code);

                      return (
                        <div
                          key={feature.code}
                          className={cn(
                            'p-4 border rounded-lg transition-all',
                            isEnabled
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-400',
                            isRequired
                              ? 'opacity-75 cursor-not-allowed'
                              : 'cursor-pointer'
                          )}
                          onClick={() => !isRequired && toggleFeature(feature.code)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center mb-1">
                                <span className="text-lg mr-2">{feature.icon}</span>
                                <h5 className="font-medium text-gray-900">{feature.name}</h5>
                                {isRequired && (
                                  <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                                    Requerido
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">{feature.description}</p>
                            </div>

                            <div className="flex-shrink-0 ml-3">
                              {isEnabled ? (
                                <div className="bg-blue-500 text-white p-1 rounded-full">
                                  <Check className="w-4 h-4" />
                                </div>
                              ) : (
                                <div className="w-6 h-6 border-2 border-gray-300 rounded-full" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex items-center justify-between bg-gray-50">
          <div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{enabledFeatures.length}</span> características habilitadas
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar Cambios'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeaturesManagerModal;

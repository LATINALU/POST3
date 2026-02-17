'use client';

import { useState } from 'react';
import { Check, Settings, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useBusinessTypesStore,
  BusinessType,
  BusinessTypeCode,
} from '@/store/business-types-store';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface BusinessTypeSelectorProps {
  currentType?: BusinessTypeCode;
  onUpdate?: (code: BusinessTypeCode) => void;
  onCustomize?: () => void;
}

export function BusinessTypeSelector({
  currentType,
  onUpdate,
  onCustomize,
}: BusinessTypeSelectorProps) {
  const { businessTypes, setBusinessType, currentTenantConfig } = useBusinessTypesStore();
  const [selectedType, setSelectedType] = useState<BusinessTypeCode>(
    currentType || currentTenantConfig?.businessTypeCode || 'general'
  );
  const [updating, setUpdating] = useState(false);

  const handleSelectType = async (typeCode: BusinessTypeCode) => {
    if (selectedType === typeCode) return;

    setUpdating(true);
    try {
      setBusinessType(typeCode);
      setSelectedType(typeCode);
      onUpdate?.(typeCode);
      toast.success('Giro de negocio actualizado correctamente');
    } catch (error) {
      toast.error('Error al actualizar el giro de negocio');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Giro del Negocio</h3>
        <p className="text-sm text-gray-600 mt-1">
          Selecciona el giro principal de este negocio. Esto determinará las características disponibles.
        </p>
      </div>

      {/* Grid de Giros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {businessTypes.filter(t => t.isActive).map((type) => (
          <BusinessTypeCard
            key={type.code}
            type={type}
            isSelected={selectedType === type.code}
            isUpdating={updating && selectedType === type.code}
            onSelect={() => handleSelectType(type.code)}
            onCustomize={selectedType === type.code ? onCustomize : undefined}
          />
        ))}
      </div>

      {updating && (
        <div className="flex items-center justify-center py-4 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Actualizando configuración...
        </div>
      )}
    </div>
  );
}

interface BusinessTypeCardProps {
  type: BusinessType;
  isSelected: boolean;
  isUpdating?: boolean;
  onSelect: () => void;
  onCustomize?: () => void;
}

function BusinessTypeCard({
  type,
  isSelected,
  isUpdating,
  onSelect,
  onCustomize,
}: BusinessTypeCardProps) {
  return (
    <div
      className={cn(
        'border-2 rounded-xl p-4 cursor-pointer transition-all',
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Icon and Name */}
          <div className="flex items-center mb-2">
            <span className="text-2xl mr-2">{type.icon}</span>
            <h4 className="font-semibold text-gray-900">{type.name}</h4>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-3">{type.description}</p>

          {/* Features Preview */}
          <div className="flex flex-wrap gap-1 mb-3">
            {type.enabledFeatures.slice(0, 3).map((feature, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
              >
                {feature}
              </span>
            ))}
            {type.enabledFeatures.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                +{type.enabledFeatures.length - 3} más
              </span>
            )}
          </div>
        </div>

        {/* Selection Indicator */}
        {isSelected && (
          <div
            className="bg-blue-500 text-white p-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: type.color }}
          >
            {isUpdating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
          </div>
        )}
      </div>

      {/* Customize Button */}
      {isSelected && onCustomize && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCustomize();
            }}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
          >
            <Settings className="w-4 h-4 mr-1" />
            Personalizar características
          </button>
        </div>
      )}
    </div>
  );
}

export default BusinessTypeSelector;

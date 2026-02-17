'use client';

import React from 'react';
import { Package, DollarSign, Box, Tag, Hash, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

interface FieldBadgeProps {
  field: string;
  showIcon?: boolean;
}

export const FieldBadge: React.FC<FieldBadgeProps> = ({ field, showIcon = true }) => {
  const getFieldConfig = (field: string) => {
    const configs: Record<string, {
      label: string;
      icon: React.ReactNode;
      color: string;
      bgColor: string;
    }> = {
      stock: {
        label: 'Stock',
        icon: <Package className="w-3 h-3" />,
        color: 'text-blue-700',
        bgColor: 'bg-blue-100',
      },
      price: {
        label: 'Precio',
        icon: <DollarSign className="w-3 h-3" />,
        color: 'text-green-700',
        bgColor: 'bg-green-100',
      },
      cost: {
        label: 'Costo',
        icon: <DollarSign className="w-3 h-3" />,
        color: 'text-red-700',
        bgColor: 'bg-red-100',
      },
      name: {
        label: 'Nombre',
        icon: <Tag className="w-3 h-3" />,
        color: 'text-purple-700',
        bgColor: 'bg-purple-100',
      },
      sku: {
        label: 'SKU',
        icon: <Hash className="w-3 h-3" />,
        color: 'text-indigo-700',
        bgColor: 'bg-indigo-100',
      },
      minStock: {
        label: 'Stock Mínimo',
        icon: <AlertTriangle className="w-3 h-3" />,
        color: 'text-orange-700',
        bgColor: 'bg-orange-100',
      },
      maxStock: {
        label: 'Stock Máximo',
        icon: <TrendingUp className="w-3 h-3" />,
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-100',
      },
      category: {
        label: 'Categoría',
        icon: <Box className="w-3 h-3" />,
        color: 'text-pink-700',
        bgColor: 'bg-pink-100',
      },
    };
    
    return configs[field] || {
      label: field,
      icon: null,
      color: 'text-gray-700',
      bgColor: 'bg-gray-100',
    };
  };

  const config = getFieldConfig(field);

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}>
      {showIcon && config.icon && <span className="mr-1.5">{config.icon}</span>}
      {config.label}
    </span>
  );
};

export default FieldBadge;

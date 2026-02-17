'use client';

import React from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'pending' | 'suspended' | 'warning';
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  label,
  size = 'md' 
}) => {
  const getStatusConfig = (status: string) => {
    const configs: Record<string, {
      icon: React.ReactNode;
      color: string;
      bgColor: string;
      defaultLabel: string;
    }> = {
      active: {
        icon: <CheckCircle className="w-3 h-3" />,
        color: 'text-green-700',
        bgColor: 'bg-green-100',
        defaultLabel: 'Activo',
      },
      inactive: {
        icon: <XCircle className="w-3 h-3" />,
        color: 'text-red-700',
        bgColor: 'bg-red-100',
        defaultLabel: 'Inactivo',
      },
      pending: {
        icon: <Clock className="w-3 h-3" />,
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-100',
        defaultLabel: 'Pendiente',
      },
      suspended: {
        icon: <AlertCircle className="w-3 h-3" />,
        color: 'text-orange-700',
        bgColor: 'bg-orange-100',
        defaultLabel: 'Suspendido',
      },
      warning: {
        icon: <AlertCircle className="w-3 h-3" />,
        color: 'text-amber-700',
        bgColor: 'bg-amber-100',
        defaultLabel: 'Advertencia',
      },
    };
    
    return configs[status] || {
      icon: null,
      color: 'text-gray-700',
      bgColor: 'bg-gray-100',
      defaultLabel: status,
    };
  };

  const config = getStatusConfig(status);
  const displayLabel = label || config.defaultLabel;
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]} ${config.bgColor} ${config.color}`}>
      {config.icon && <span className="mr-1.5">{config.icon}</span>}
      {displayLabel}
    </span>
  );
};

export default StatusBadge;

'use client';

import React from 'react';
import { 
  Crown, Shield, Briefcase, Users, CreditCard, 
  Coffee, Package, Eye
} from 'lucide-react';

interface RoleBadgeProps {
  role: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, size = 'md' }) => {
  const getRoleConfig = (role: string) => {
    const configs: Record<string, {
      label: string;
      icon: React.ReactNode;
      color: string;
      bgColor: string;
    }> = {
      owner: {
        label: 'Propietario',
        icon: <Crown className="w-3 h-3" />,
        color: 'text-purple-700',
        bgColor: 'bg-purple-100',
      },
      admin: {
        label: 'Administrador',
        icon: <Shield className="w-3 h-3" />,
        color: 'text-blue-700',
        bgColor: 'bg-blue-100',
      },
      manager: {
        label: 'Gerente',
        icon: <Briefcase className="w-3 h-3" />,
        color: 'text-green-700',
        bgColor: 'bg-green-100',
      },
      supervisor: {
        label: 'Supervisor',
        icon: <Users className="w-3 h-3" />,
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-100',
      },
      cashier: {
        label: 'Cajero',
        icon: <CreditCard className="w-3 h-3" />,
        color: 'text-indigo-700',
        bgColor: 'bg-indigo-100',
      },
      waiter: {
        label: 'Mesero',
        icon: <Coffee className="w-3 h-3" />,
        color: 'text-pink-700',
        bgColor: 'bg-pink-100',
      },
      inventory: {
        label: 'Inventario',
        icon: <Package className="w-3 h-3" />,
        color: 'text-orange-700',
        bgColor: 'bg-orange-100',
      },
      readonly: {
        label: 'Solo Lectura',
        icon: <Eye className="w-3 h-3" />,
        color: 'text-gray-700',
        bgColor: 'bg-gray-100',
      },
    };
    
    return configs[role] || {
      label: role,
      icon: null,
      color: 'text-gray-700',
      bgColor: 'bg-gray-100',
    };
  };

  const config = getRoleConfig(role);
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]} ${config.bgColor} ${config.color}`}>
      {config.icon && <span className="mr-1.5">{config.icon}</span>}
      {config.label}
    </span>
  );
};

export default RoleBadge;

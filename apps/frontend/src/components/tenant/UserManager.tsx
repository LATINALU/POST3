'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TenantUser {
  id: string;
  username: string;
  email?: string;
  fullName: string;
  defaultRole: string;
  requiresPin: boolean;
  lastLogin?: string;
  isActive: boolean;
  createdAt: string;
}

interface CurrentUser {
  id: string;
  role: string;
  tenantId: string;
  maxUsers?: number;
}

const roleOptions = [
  { value: 'owner', label: 'Propietario', color: 'bg-purple-500', canAssign: ['owner'] },
  { value: 'admin', label: 'Administrador', color: 'bg-indigo-500', canAssign: ['owner'] },
  { value: 'manager', label: 'Gerente', color: 'bg-blue-500', canAssign: ['owner', 'admin'] },
  { value: 'supervisor', label: 'Supervisor', color: 'bg-cyan-500', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'cashier', label: 'Cajero', color: 'bg-green-500', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'waiter', label: 'Mesero', color: 'bg-orange-500', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'inventory', label: 'Inventario', color: 'bg-amber-500', canAssign: ['owner', 'admin', 'manager'] },
  { value: 'readonly', label: 'Solo Lectura', color: 'bg-gray-500', canAssign: ['owner', 'admin', 'manager'] },
];

interface UserManagerProps {
  tenantId: string;
  currentUser: CurrentUser;
}

export function UserManager({ tenantId, currentUser }: UserManagerProps) {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    fullName: '',
    role: 'cashier',
  });

  const maxUsers = currentUser.maxUsers || 50;
  const canManageUsers = ['owner', 'admin'].includes(currentUser.role);

  useEffect(() => {
    loadUsers();
  }, [tenantId]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      // API call would go here
      // const response = await fetch(`/api/tenant/${tenantId}/users`);
      // const data = await response.json();
      
      // Mock data for now
      setUsers([
        {
          id: '1',
          username: 'admin',
          email: 'admin@negocio.com',
          fullName: 'Administrador Principal',
          defaultRole: 'owner',
          requiresPin: false,
          lastLogin: '2024-01-15T10:30:00',
          isActive: true,
          createdAt: '2024-01-01',
        },
        {
          id: '2',
          username: 'maria.garcia',
          email: 'maria@negocio.com',
          fullName: 'María García',
          defaultRole: 'manager',
          requiresPin: false,
          lastLogin: '2024-01-14T15:45:00',
          isActive: true,
          createdAt: '2024-01-05',
        },
        {
          id: '3',
          username: 'juan.perez',
          email: 'juan@negocio.com',
          fullName: 'Juan Pérez',
          defaultRole: 'cashier',
          requiresPin: true,
          lastLogin: '2024-01-15T09:00:00',
          isActive: true,
          createdAt: '2024-01-10',
        },
        {
          id: '4',
          username: 'ana.lopez',
          fullName: 'Ana López',
          defaultRole: 'waiter',
          requiresPin: true,
          isActive: false,
          createdAt: '2024-01-12',
        },
      ]);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.username || !newUser.fullName) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    try {
      // API call would go here
      const tempPin = Math.floor(1000 + Math.random() * 9000).toString();
      const tempPassword = Math.random().toString(36).slice(-8);

      alert(`Usuario creado exitosamente!\n\nCredenciales temporales:\nUsuario: ${newUser.username}\nContraseña: ${tempPassword}\n${['cashier', 'waiter', 'inventory'].includes(newUser.role) ? `PIN: ${tempPin}` : ''}`);

      setShowCreateModal(false);
      setNewUser({ username: '', email: '', fullName: '', role: 'cashier' });
      loadUsers();
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    const action = currentStatus ? 'desactivar' : 'activar';
    if (!confirm(`¿Estás seguro de ${action} este usuario?`)) return;

    try {
      // API call would go here
      setUsers(users.map(u => 
        u.id === userId ? { ...u, isActive: !currentStatus } : u
      ));
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  const handleResetPassword = async (userId: string, username: string) => {
    if (!confirm(`¿Generar nueva contraseña para ${username}?`)) return;

    try {
      // API call would go here
      const tempPassword = Math.random().toString(36).slice(-8);
      alert(`Nueva contraseña temporal: ${tempPassword}`);
    } catch (error) {
      console.error('Error resetting password:', error);
    }
  };

  const handleResetPin = async (userId: string, username: string) => {
    if (!confirm(`¿Generar nuevo PIN para ${username}?`)) return;

    try {
      // API call would go here
      const newPin = Math.floor(1000 + Math.random() * 9000).toString();
      alert(`Nuevo PIN: ${newPin}`);
    } catch (error) {
      console.error('Error resetting PIN:', error);
    }
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      // API call would go here
      setUsers(users.map(u => 
        u.id === userId ? { ...u, defaultRole: newRole } : u
      ));
    } catch (error) {
      console.error('Error changing role:', error);
    }
  };

  const getRoleInfo = (role: string) => {
    return roleOptions.find(r => r.value === role) || { label: role, color: 'bg-gray-500' };
  };

  const canAssignRole = (targetRole: string) => {
    const roleInfo = roleOptions.find(r => r.value === targetRole);
    return roleInfo?.canAssign.includes(currentUser.role) || false;
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (user.email?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    const matchesRole = filterRole === 'all' || user.defaultRole === filterRole;
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && user.isActive) ||
                         (filterStatus === 'inactive' && !user.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Gestión de Usuarios</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {users.length} de {maxUsers} usuarios utilizados
            </p>
          </div>
          {canManageUsers && (
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button disabled={users.length >= maxUsers}>
                  + Agregar Usuario
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                  <DialogDescription>
                    Se generarán credenciales temporales automáticamente.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Nombre de Usuario *</Label>
                    <Input
                      id="username"
                      value={newUser.username}
                      onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                      placeholder="Ej: juan.perez"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nombre Completo *</Label>
                    <Input
                      id="fullName"
                      value={newUser.fullName}
                      onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                      placeholder="Ej: Juan Pérez García"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email (opcional)</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="juan@ejemplo.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Rol</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions
                          .filter(role => canAssignRole(role.value))
                          .map((role) => (
                            <SelectItem key={role.value} value={role.value}>
                              {role.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {['cashier', 'waiter', 'inventory'].includes(newUser.role) && (
                    <p className="text-sm text-muted-foreground">
                      ℹ️ Se generará un PIN de 4 dígitos para acceso rápido.
                    </p>
                  )}
                  <Button onClick={handleCreateUser} className="w-full">
                    Crear Usuario
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Input
            placeholder="Buscar usuario..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-48"
          />
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Rol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los roles</SelectItem>
              {roleOptions.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Último Acceso</TableHead>
                <TableHead>Estado</TableHead>
                {canManageUsers && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => {
                const roleInfo = getRoleInfo(user.defaultRole);
                const isCurrentUser = user.id === currentUser.id;
                const canModify = canManageUsers && !isCurrentUser && user.defaultRole !== 'owner';
                
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {user.fullName}
                          {isCurrentUser && (
                            <Badge variant="outline" className="text-xs">Tú</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          @{user.username}
                          {user.email && ` • ${user.email}`}
                        </div>
                        {user.requiresPin && (
                          <Badge variant="outline" className="text-xs mt-1">
                            🔢 Requiere PIN
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${roleInfo.color} text-white`}>
                        {roleInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.lastLogin 
                        ? new Date(user.lastLogin).toLocaleString('es-MX', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : 'Nunca'
                      }
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? 'default' : 'secondary'}>
                        {user.isActive ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </TableCell>
                    {canManageUsers && (
                      <TableCell>
                        {canModify ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                ⋮
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleResetPassword(user.id, user.username)}
                              >
                                🔑 Resetear Contraseña
                              </DropdownMenuItem>
                              {user.requiresPin && (
                                <DropdownMenuItem
                                  onClick={() => handleResetPin(user.id, user.username)}
                                >
                                  🔢 Resetear PIN
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              {roleOptions
                                .filter(r => canAssignRole(r.value) && r.value !== user.defaultRole)
                                .map(role => (
                                  <DropdownMenuItem
                                    key={role.value}
                                    onClick={() => handleChangeRole(user.id, role.value)}
                                  >
                                    Cambiar a {role.label}
                                  </DropdownMenuItem>
                                ))
                              }
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleToggleActive(user.id, user.isActive)}
                                className={user.isActive ? 'text-destructive' : 'text-green-600'}
                              >
                                {user.isActive ? '⛔ Desactivar' : '✅ Activar'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No se encontraron usuarios
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UserManager;

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  ArrowLeft,
  LogOut,
  Shield,
  X,
  Zap,
  Plus,
  UserPlus,
  Phone,
  Mail,
  Key,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMultiAuthStore, TenantUser, TenantUserRole } from '@/store/multi-auth-store';
import toast from 'react-hot-toast';

export default function SelectUserPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tenantId = searchParams.get('tenantId');
  
  const {
    masterAuth,
    tenantAuth,
    getTenantUsers,
    loginAsTenantUser,
    switchToMasterDashboard,
    masterLogout,
  } = useMultiAuthStore();

  const [users, setUsers] = useState<TenantUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<TenantUser | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  const [newUser, setNewUser] = useState({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: '',
    role: 'cashier' as TenantUserRole,
    requiresPin: false,
    pin: '',
  });

  useEffect(() => {
    if (!masterAuth.isAuthenticated) {
      router.push('/master-login');
      return;
    }
    
    if (!tenantId || !tenantAuth.tenant) {
      router.push('/select-tenant');
      return;
    }
    
    const tenantUsers = getTenantUsers(tenantId);
    setUsers(tenantUsers);
  }, [masterAuth.isAuthenticated, tenantId, tenantAuth.tenant, router, getTenantUsers]);

  const handleUserClick = (user: TenantUser) => {
    setSelectedUser(user);
    
    if (user.requiresPin) {
      setShowPinModal(true);
      setPin('');
    } else {
      handleLogin(user.id);
    }
  };

  const handleLogin = async (userId: string, userPin?: string) => {
    setIsLoading(true);
    
    try {
      const result = await loginAsTenantUser(userId, userPin);
      
      if (result.success) {
        toast.success('Bienvenido!');
        router.push('/dashboard');
      } else {
        toast.error(result.error || 'Error de autenticacion');
      }
    } catch (error) {
      toast.error('Error de conexion');
    } finally {
      setIsLoading(false);
      setShowPinModal(false);
    }
  };

  const handlePinSubmit = () => {
    if (!selectedUser) return;
    
    if (pin.length !== 6) {
      toast.error('El PIN debe tener 6 digitos');
      return;
    }
    
    handleLogin(selectedUser.id, pin);
  };

  const handleBackToTenants = () => {
    switchToMasterDashboard();
    router.push('/select-tenant');
  };

  const handleLogout = () => {
    masterLogout();
    router.push('/master-login');
  };

  const handleCreateUser = async () => {
    // Validaciones
    if (!newUser.fullName.trim()) {
      toast.error('El nombre completo es requerido');
      return;
    }
    if (!newUser.username.trim() || newUser.username.length < 4) {
      toast.error('El usuario debe tener al menos 4 caracteres');
      return;
    }
    if (!newUser.password || newUser.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (newUser.password !== newUser.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (newUser.requiresPin && newUser.pin.length !== 6) {
      toast.error('El PIN debe tener 6 dígitos');
      return;
    }
    
    setIsCreating(true);
    
    try {
      const response = await fetch(`/api/tenants/${tenantId}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newUser.fullName,
          username: newUser.username,
          password: newUser.password,
          email: newUser.email || null,
          phone: newUser.phone || null,
          role: newUser.role,
          requiresPin: newUser.requiresPin,
          pin: newUser.requiresPin ? newUser.pin : null,
        }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al crear usuario');
      }
      
      const createdUser = await response.json();
      
      // Agregar al estado local
      setUsers(prev => [...prev, createdUser]);
      
      toast.success(`Usuario "${newUser.fullName}" creado`);
      setShowCreateModal(false);
      setNewUser({
        fullName: '',
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
        phone: '',
        role: 'cashier',
        requiresPin: false,
        pin: '',
      });
    } catch (error: any) {
      toast.error(error.message || 'Error al crear usuario');
    } finally {
      setIsCreating(false);
    }
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      owner: 'bg-purple-500',
      manager: 'bg-blue-500',
      supervisor: 'bg-cyan-500',
      cashier: 'bg-green-500',
      inventory: 'bg-amber-500',
      waiter: 'bg-orange-500',
    };
    return colors[role] || 'bg-gray-500';
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      owner: 'Dueno',
      manager: 'Gerente',
      supervisor: 'Supervisor',
      cashier: 'Cajero',
      inventory: 'Almacen',
      waiter: 'Mesero',
    };
    return labels[role] || role;
  };

  if (!masterAuth.isAuthenticated || !tenantAuth.tenant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleBackToTenants}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl">
                  {tenantAuth.tenant.logo || tenantAuth.tenant.name.charAt(0)}
                </div>
                <div>
                  <h1 className="font-bold text-lg">{tenantAuth.tenant.name}</h1>
                  <p className="text-sm text-muted-foreground">Selecciona tu usuario</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button onClick={() => setShowCreateModal(true)} size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Nuevo Usuario
              </Button>
              <Badge variant="outline" className="gap-1">
                <Shield className="h-3 w-3" />
                {masterAuth.user?.fullName}
              </Badge>
              <Button variant="outline" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Quien esta operando?</h2>
          <p className="text-muted-foreground">
            Selecciona tu perfil para continuar
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {users.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`cursor-pointer hover:shadow-lg transition-all hover:scale-105 ${
                  isLoading && selectedUser?.id === user.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handleUserClick(user)}
              >
                <CardContent className="p-6 text-center">
                  <Avatar className="h-20 w-20 mx-auto mb-4 ring-4 ring-background shadow-lg">
                    {user.avatar ? (
                      <AvatarImage src={user.avatar} alt={user.fullName} />
                    ) : null}
                    <AvatarFallback className={`${getRoleColor(user.defaultRole)} text-white text-2xl font-bold`}>
                      {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <h3 className="font-semibold text-lg mb-1">{user.fullName}</h3>
                  
                  <Badge 
                    variant="secondary" 
                    className="mb-3"
                    style={{ backgroundColor: user.roles[0]?.color + '20', color: user.roles[0]?.color }}
                  >
                    {getRoleLabel(user.defaultRole)}
                  </Badge>
                  
                  {user.requiresPin && (
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-2">
                      <Lock className="h-3 w-3" />
                      <span>Requiere PIN</span>
                    </div>
                  )}

                  {isLoading && selectedUser?.id === user.id && (
                    <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400">
            <Zap className="h-4 w-4" />
            <span className="text-sm font-medium">Modo rapido disponible para cajeros</span>
          </div>
        </div>
      </main>

      <Dialog open={showPinModal} onOpenChange={setShowPinModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Ingresa tu PIN</DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              <div className="text-center">
                <Avatar className="h-16 w-16 mx-auto mb-3">
                  <AvatarFallback className={`${getRoleColor(selectedUser.defaultRole)} text-white text-xl font-bold`}>
                    {selectedUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold">{selectedUser.fullName}</p>
                <p className="text-sm text-muted-foreground">{getRoleLabel(selectedUser.defaultRole)}</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-center gap-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`w-10 h-12 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${
                        pin[i] ? 'border-primary bg-primary/10' : 'border-muted'
                      }`}
                    >
                      {pin[i] ? '•' : ''}
                    </div>
                  ))}
                </div>

                <Input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-2xl tracking-widest"
                  placeholder="••••••"
                  autoFocus
                />

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowPinModal(false);
                      setPin('');
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handlePinSubmit}
                    disabled={pin.length !== 6 || isLoading}
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    ) : (
                      'Ingresar'
                    )}
                  </Button>
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  Demo: Ingresa cualquier PIN de 6 digitos
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create User Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Crear Nuevo Usuario
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Información básica */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Información Personal</h4>
              
              <div>
                <label className="block text-sm font-medium mb-1">Nombre Completo *</label>
                <Input
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  placeholder="Juan Pérez García"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    <Mail className="h-3 w-3 inline mr-1" />
                    Email
                  </label>
                  <Input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    <Phone className="h-3 w-3 inline mr-1" />
                    Teléfono
                  </label>
                  <Input
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    placeholder="555-123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Credenciales */}
            <div className="space-y-3 pt-3 border-t">
              <h4 className="font-medium text-sm text-muted-foreground">Credenciales de Acceso</h4>
              
              <div>
                <label className="block text-sm font-medium mb-1">Usuario *</label>
                <Input
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                  placeholder="juanperez"
                />
                <p className="text-xs text-muted-foreground mt-1">Solo letras, números y guión bajo</p>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Contraseña *</label>
                  <Input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Confirmar *</label>
                  <Input
                    type="password"
                    value={newUser.confirmPassword}
                    onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            {/* Rol y permisos */}
            <div className="space-y-3 pt-3 border-t">
              <h4 className="font-medium text-sm text-muted-foreground">Rol y Permisos</h4>
              
              <div>
                <label className="block text-sm font-medium mb-1">Rol del Usuario *</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as TenantUserRole })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary bg-background"
                >
                  <option value="owner">👑 Dueño - Acceso total</option>
                  <option value="manager">👔 Gerente - Administración</option>
                  <option value="supervisor">📋 Supervisor - Control operativo</option>
                  <option value="cashier">💵 Cajero - Ventas</option>
                  <option value="inventory">📦 Almacén - Inventario</option>
                  <option value="waiter">🍽️ Mesero - Servicio</option>
                </select>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <input
                  type="checkbox"
                  id="requiresPin"
                  checked={newUser.requiresPin}
                  onChange={(e) => setNewUser({ ...newUser, requiresPin: e.target.checked, pin: '' })}
                  className="h-4 w-4"
                />
                <label htmlFor="requiresPin" className="text-sm">
                  <Key className="h-3 w-3 inline mr-1" />
                  Requiere PIN de acceso rápido
                </label>
              </div>
              
              {newUser.requiresPin && (
                <div>
                  <label className="block text-sm font-medium mb-1">PIN (6 dígitos) *</label>
                  <Input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newUser.pin}
                    onChange={(e) => setNewUser({ ...newUser, pin: e.target.value.replace(/\D/g, '') })}
                    placeholder="••••••"
                    className="text-center tracking-widest"
                  />
                </div>
              )}
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-3 border-t">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowCreateModal(false)}
                disabled={isCreating}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1"
                onClick={handleCreateUser}
                disabled={isCreating}
              >
                {isCreating ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Usuario
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

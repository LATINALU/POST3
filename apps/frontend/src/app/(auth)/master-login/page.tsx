'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Mail, Lock, Eye, EyeOff, Loader2, KeyRound, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import toast from 'react-hot-toast';

export default function MasterLoginPage() {
  const router = useRouter();
  const { masterLogin, verify2FA, requires2FA } = useMultiAuthStore();
  
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Ingresa email y contraseña');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await masterLogin(email, password);
      
      if (result.success) {
        if (result.requires2FA) {
          setStep('2fa');
          toast.success('Ingresa el código de autenticación');
        } else {
          toast.success('¡Bienvenido!');
          router.push('/select-tenant');
        }
      } else {
        toast.error(result.error || 'Error de autenticación');
      }
    } catch (error) {
      toast.error('Error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (twoFactorCode.length !== 6) {
      toast.error('El código debe tener 6 dígitos');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await verify2FA(twoFactorCode);
      
      if (result.success) {
        toast.success('¡Verificación exitosa!');
        router.push('/select-tenant');
      } else {
        toast.error(result.error || 'Código incorrecto');
      }
    } catch (error) {
      toast.error('Error de verificación');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl bg-white/10 backdrop-blur-xl">
          <CardHeader className="text-center pb-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mx-auto mb-4 h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <Shield className="h-10 w-10 text-white" />
            </motion.div>
            <CardTitle className="text-3xl font-bold text-white">NovaPoint</CardTitle>
            <CardDescription className="text-blue-200">
              Sistema de Punto de Venta Multi-Negocio
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <AnimatePresence mode="wait">
              {step === 'credentials' ? (
                <motion.form
                  key="credentials"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleCredentialsSubmit}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-blue-100">
                      Email de Administrador
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-300" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="admin@novapoint.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-blue-300/50 focus:border-blue-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-blue-100">
                      Contraseña
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-300" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-blue-300/50 focus:border-blue-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-6 text-lg shadow-lg shadow-blue-500/30"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Ingresar como Administrador
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>

                  <div className="mt-6 p-4 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-xs text-blue-200 mb-2">Credenciales de prueba:</p>
                    <div className="space-y-1 text-xs text-blue-300">
                      <p><strong>Super Admin:</strong> superadmin@novapoint.com / super123</p>
                      <p><strong>Admin:</strong> admin@novapoint.com / admin123</p>
                    </div>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="2fa"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handle2FASubmit}
                  className="space-y-5"
                >
                  <div className="text-center mb-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center"
                    >
                      <KeyRound className="h-8 w-8 text-green-400" />
                    </motion.div>
                    <h3 className="text-lg font-semibold text-white">Verificación de Dos Factores</h3>
                    <p className="text-sm text-blue-200 mt-1">
                      Ingresa el código de 6 dígitos de tu app de autenticación
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="2fa-code" className="text-blue-100">
                      Código 2FA
                    </Label>
                    <Input
                      id="2fa-code"
                      type="text"
                      placeholder="000000"
                      maxLength={6}
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                      className="text-center text-2xl tracking-widest bg-white/10 border-white/20 text-white placeholder:text-blue-300/50 focus:border-blue-400"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading || twoFactorCode.length !== 6}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-6 text-lg shadow-lg shadow-green-500/30"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Verificar Código
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="w-full text-sm text-blue-300 hover:text-white transition-colors"
                  >
                    ← Volver al inicio de sesión
                  </button>

                  <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <p className="text-xs text-yellow-200">
                      <strong>Demo:</strong> Ingresa cualquier código de 6 dígitos (ej: 123456)
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-blue-300/60 mt-6">
          NovaPoint © 2024 - Sistema de Punto de Venta
        </p>
      </motion.div>
    </div>
  );
}

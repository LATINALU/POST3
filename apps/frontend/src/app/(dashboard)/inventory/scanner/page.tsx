'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ScanLine,
  Camera,
  CameraOff,
  Package,
  ArrowLeft,
  Plus,
  Minus,
  Check,
  X,
  Search,
  AlertTriangle,
  Keyboard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdvancedInventoryStore, Product } from '@/store/advanced-inventory-store';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface ScannedProduct extends Product {
  scannedQuantity: number;
}

export default function BarcodeScannerPage() {
  const router = useRouter();
  const { products, getProductByBarcode, categories } = useAdvancedInventoryStore();
  
  const [isScanning, setIsScanning] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [scannedProducts, setScannedProducts] = useState<ScannedProduct[]>([]);
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'camera' | 'manual'>('manual');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus on manual input when in manual mode
    if (inputMode === 'manual' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [inputMode]);

  useEffect(() => {
    return () => {
      // Cleanup camera stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsScanning(true);
      setCameraError(null);
      toast.success('Camara iniciada');
    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraError('No se pudo acceder a la camara');
      setInputMode('manual');
      toast.error('Error al acceder a la camara');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleBarcodeSearch = (barcode: string) => {
    if (!barcode.trim()) return;

    const product = getProductByBarcode(barcode);
    
    if (product) {
      setLastScanned(product);
      setNotFound(null);
      
      // Check if already scanned
      const existingIndex = scannedProducts.findIndex(p => p.id === product.id);
      if (existingIndex >= 0) {
        // Increment quantity
        const updated = [...scannedProducts];
        updated[existingIndex].scannedQuantity += 1;
        setScannedProducts(updated);
        toast.success(`+1 ${product.name}`);
      } else {
        // Add new
        setScannedProducts([...scannedProducts, { ...product, scannedQuantity: 1 }]);
        toast.success(`Agregado: ${product.name}`);
      }
    } else {
      setLastScanned(null);
      setNotFound(barcode);
      toast.error('Producto no encontrado');
    }
    
    setManualInput('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleBarcodeSearch(manualInput);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setScannedProducts(prev => 
      prev.map(p => {
        if (p.id === productId) {
          const newQty = Math.max(0, p.scannedQuantity + delta);
          return { ...p, scannedQuantity: newQty };
        }
        return p;
      }).filter(p => p.scannedQuantity > 0)
    );
  };

  const removeProduct = (productId: string) => {
    setScannedProducts(prev => prev.filter(p => p.id !== productId));
  };

  const clearAll = () => {
    setScannedProducts([]);
    setLastScanned(null);
    setNotFound(null);
  };

  const totalItems = scannedProducts.reduce((sum, p) => sum + p.scannedQuantity, 0);
  const totalValue = scannedProducts.reduce((sum, p) => sum + (p.scannedQuantity * p.price.retailPrice), 0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/inventory/advanced">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ScanLine className="h-6 w-6" />
            Escaner de Productos
          </h1>
          <p className="text-muted-foreground">Escanea codigos de barras para buscar productos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner Section */}
        <div className="space-y-4">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={inputMode === 'manual' ? 'default' : 'outline'}
              className="flex-1 gap-2"
              onClick={() => {
                setInputMode('manual');
                stopCamera();
              }}
            >
              <Keyboard className="h-4 w-4" />
              Manual
            </Button>
            <Button
              variant={inputMode === 'camera' ? 'default' : 'outline'}
              className="flex-1 gap-2"
              onClick={() => {
                setInputMode('camera');
                startCamera();
              }}
            >
              <Camera className="h-4 w-4" />
              Camara
            </Button>
          </div>

          {/* Manual Input */}
          {inputMode === 'manual' && (
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      ref={inputRef}
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder="Ingresa o escanea codigo de barras..."
                      className="pl-10 text-lg h-12"
                      autoFocus
                    />
                  </div>
                  <Button type="submit" className="w-full gap-2">
                    <Search className="h-4 w-4" />
                    Buscar Producto
                  </Button>
                </form>
                
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Conecta un lector de codigos de barras USB para escaneo automatico
                </p>
              </CardContent>
            </Card>
          )}

          {/* Camera View */}
          {inputMode === 'camera' && (
            <Card>
              <CardContent className="pt-6">
                {cameraError ? (
                  <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center gap-4">
                    <CameraOff className="h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">{cameraError}</p>
                    <Button onClick={startCamera}>Reintentar</Button>
                  </div>
                ) : (
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full aspect-video bg-black rounded-lg"
                    />
                    {isScanning && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-64 h-32 border-2 border-green-500 rounded-lg relative">
                          <motion.div
                            className="absolute top-0 left-0 right-0 h-0.5 bg-green-500"
                            animate={{ y: [0, 128, 0] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  {isScanning ? (
                    <Button variant="destructive" className="flex-1" onClick={stopCamera}>
                      <CameraOff className="h-4 w-4 mr-2" />
                      Detener
                    </Button>
                  ) : (
                    <Button className="flex-1" onClick={startCamera}>
                      <Camera className="h-4 w-4 mr-2" />
                      Iniciar Camara
                    </Button>
                  )}
                </div>

                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Nota: El escaneo de camara requiere una libreria de decodificacion adicional
                </p>
              </CardContent>
            </Card>
          )}

          {/* Last Scanned Result */}
          <AnimatePresence mode="wait">
            {lastScanned && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-green-500/50 bg-green-500/5">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{lastScanned.name}</p>
                        <p className="text-sm text-muted-foreground">{lastScanned.sku}</p>
                      </div>
                      <p className="text-xl font-bold text-green-500">
                        {formatCurrency(lastScanned.price.retailPrice)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {notFound && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-amber-500/50 bg-amber-500/5">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                        <AlertTriangle className="h-6 w-6 text-amber-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Producto no encontrado</p>
                        <p className="text-sm text-muted-foreground">Codigo: {notFound}</p>
                      </div>
                      <Link href={`/inventory/add?barcode=${notFound}`}>
                        <Button size="sm" variant="outline">
                          <Plus className="h-4 w-4 mr-1" />
                          Crear
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Scanned Products List */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Productos Escaneados ({totalItems})
                </CardTitle>
                {scannedProducts.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    Limpiar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {scannedProducts.length === 0 ? (
                <div className="py-8 text-center">
                  <ScanLine className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">
                    Escanea productos para agregarlos a la lista
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scannedProducts.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                    >
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-lg">
                        {categories.find(c => c.id === product.categoryId)?.icon || '📦'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(product.price.retailPrice)} c/u
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(product.id, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {product.scannedQuantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(product.id, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="font-medium w-20 text-right">
                        {formatCurrency(product.scannedQuantity * product.price.retailPrice)}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500"
                        onClick={() => removeProduct(product.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Summary */}
          {scannedProducts.length > 0 && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">Total ({totalItems} items)</span>
                  <span className="text-2xl font-bold">{formatCurrency(totalValue)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline">
                    Ajustar Stock
                  </Button>
                  <Link href="/pos">
                    <Button className="w-full">
                      Ir a Venta
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

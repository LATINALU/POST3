'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Package,
  ArrowLeft,
  Save,
  Image,
  Tag,
  DollarSign,
  Boxes,
  Info,
  ChevronDown,
  Plus,
  X,
  Barcode,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdvancedInventoryStore, BusinessType } from '@/store/advanced-inventory-store';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import toast from 'react-hot-toast';
import Link from 'next/link';

// Dynamic fields by business type
const businessTypeFields: Record<BusinessType, { name: string; label: string; type: string; options?: string[]; required?: boolean }[]> = {
  grocery: [
    { name: 'expiryDate', label: 'Fecha de Caducidad', type: 'date' },
    { name: 'batchNumber', label: 'Numero de Lote', type: 'text' },
    { name: 'storageTemperature', label: 'Temperatura de Almacenamiento', type: 'select', options: ['ambient', 'refrigerated', 'frozen'] },
    { name: 'shelfLifeDays', label: 'Vida Util (dias)', type: 'number' },
  ],
  restaurant: [
    { name: 'expiryDate', label: 'Fecha de Caducidad', type: 'date' },
    { name: 'batchNumber', label: 'Numero de Lote', type: 'text' },
    { name: 'storageTemperature', label: 'Temperatura', type: 'select', options: ['ambient', 'refrigerated', 'frozen'] },
    { name: 'portionSize', label: 'Tamaño Porcion', type: 'text' },
  ],
  hardware: [
    { name: 'material', label: 'Material', type: 'text' },
    { name: 'weight', label: 'Peso (kg)', type: 'number' },
    { name: 'dimensions', label: 'Dimensiones (LxWxH cm)', type: 'text' },
    { name: 'warrantyMonths', label: 'Garantia (meses)', type: 'number' },
  ],
  clothing: [
    { name: 'size', label: 'Talla', type: 'text', required: true },
    { name: 'color', label: 'Color', type: 'text', required: true },
    { name: 'material', label: 'Material', type: 'text' },
    { name: 'gender', label: 'Genero', type: 'select', options: ['men', 'women', 'unisex', 'kids'] },
    { name: 'season', label: 'Temporada', type: 'select', options: ['spring', 'summer', 'fall', 'winter', 'all'] },
  ],
  cleaning: [
    { name: 'volume', label: 'Volumen', type: 'number' },
    { name: 'volumeUnit', label: 'Unidad', type: 'select', options: ['ml', 'L', 'oz', 'gal'] },
    { name: 'concentration', label: 'Concentracion', type: 'text' },
    { name: 'fragrance', label: 'Fragancia', type: 'text' },
    { name: 'isConcentrated', label: 'Es Concentrado', type: 'checkbox' },
  ],
  electronics: [
    { name: 'brand', label: 'Marca', type: 'text' },
    { name: 'model', label: 'Modelo', type: 'text' },
    { name: 'warrantyMonths', label: 'Garantia (meses)', type: 'number' },
    { name: 'voltage', label: 'Voltaje', type: 'text' },
    { name: 'serialRequired', label: 'Requiere Serie', type: 'checkbox' },
  ],
  stationery: [
    { name: 'brand', label: 'Marca', type: 'text' },
    { name: 'packSize', label: 'Cantidad por Paquete', type: 'number' },
    { name: 'color', label: 'Color', type: 'text' },
  ],
  beauty: [
    { name: 'brand', label: 'Marca', type: 'text' },
    { name: 'volume', label: 'Contenido', type: 'text' },
    { name: 'ingredients', label: 'Ingredientes', type: 'textarea' },
    { name: 'expiryDate', label: 'Fecha de Caducidad', type: 'date' },
  ],
  bakery: [
    { name: 'expiryDate', label: 'Fecha de Caducidad', type: 'date' },
    { name: 'allergens', label: 'Alergenos', type: 'text' },
    { name: 'storageTemperature', label: 'Temperatura', type: 'select', options: ['ambient', 'refrigerated', 'frozen'] },
  ],
  pharmacy_otc: [
    { name: 'activeIngredient', label: 'Ingrediente Activo', type: 'text' },
    { name: 'dosage', label: 'Dosis', type: 'text' },
    { name: 'expiryDate', label: 'Fecha de Caducidad', type: 'date', required: true },
    { name: 'batchNumber', label: 'Lote', type: 'text', required: true },
  ],
  general: [],
};

const temperatureLabels: Record<string, string> = {
  ambient: 'Ambiente',
  refrigerated: 'Refrigerado',
  frozen: 'Congelado',
};

const genderLabels: Record<string, string> = {
  men: 'Hombre',
  women: 'Mujer',
  unisex: 'Unisex',
  kids: 'Niños',
};

const seasonLabels: Record<string, string> = {
  spring: 'Primavera',
  summer: 'Verano',
  fall: 'Otoño',
  winter: 'Invierno',
  all: 'Todas',
};

export default function AddProductPage() {
  const router = useRouter();
  const { categories, locations, addProduct } = useAdvancedInventoryStore();
  const { tenantAuth } = useMultiAuthStore();

  const businessType = (tenantAuth.tenant?.businessType || 'general') as BusinessType;

  const [formData, setFormData] = useState({
    sku: '',
    barcode: '',
    name: '',
    description: '',
    categoryId: '',
    costPrice: '',
    retailPrice: '',
    taxPercentage: '16',
    initialStock: '',
    locationId: locations[0]?.id || '',
    minStock: '5',
    isTaxable: true,
    isReturnable: true,
    requiresSerial: false,
    requiresLot: false,
  });

  const [attributes, setAttributes] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: (e.target as HTMLInputElement).checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleAttributeChange = (name: string, value: any) => {
    setAttributes({ ...attributes, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.sku || !formData.name || !formData.retailPrice) {
      toast.error('Completa los campos requeridos');
      return;
    }

    setIsSubmitting(true);

    try {
      const costPrice = parseFloat(formData.costPrice) || 0;
      const retailPrice = parseFloat(formData.retailPrice);
      const markup = costPrice > 0 ? ((retailPrice - costPrice) / costPrice) * 100 : 0;

      const newProduct = addProduct({
        sku: formData.sku,
        barcode: formData.barcode || undefined,
        name: formData.name,
        description: formData.description || undefined,
        categoryId: formData.categoryId || undefined,
        categoryName: categories.find(c => c.id === formData.categoryId)?.name,
        businessType,
        productType: 'physical',
        status: 'active',
        isTaxable: formData.isTaxable,
        isReturnable: formData.isReturnable,
        requiresSerial: formData.requiresSerial,
        requiresLot: formData.requiresLot,
        price: {
          costPrice,
          basePrice: retailPrice,
          retailPrice,
          taxPercentage: parseFloat(formData.taxPercentage),
          markupPercentage: Math.round(markup),
        },
        totalStock: parseInt(formData.initialStock) || 0,
        availableStock: parseInt(formData.initialStock) || 0,
        reservedStock: 0,
        stockByLocation: formData.initialStock && formData.locationId ? [{
          locationId: formData.locationId,
          locationName: locations.find(l => l.id === formData.locationId)?.name || '',
          quantity: parseInt(formData.initialStock),
          reservedQuantity: 0,
          availableQuantity: parseInt(formData.initialStock),
          minStock: parseInt(formData.minStock),
          costPrice,
          sellingPrice: retailPrice,
        }] : [],
        attributes,
      });

      toast.success('Producto creado exitosamente');
      router.push('/inventory/advanced');
    } catch (error) {
      toast.error('Error al crear el producto');
    } finally {
      setIsSubmitting(false);
    }
  };

  const dynamicFields = businessTypeFields[businessType] || [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/inventory/advanced">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Agregar Producto</h1>
          <p className="text-muted-foreground">Completa la informacion del nuevo producto</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Informacion Basica
            </CardTitle>
            <CardDescription>Datos principales del producto</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  placeholder="PRD-001"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="barcode">Codigo de Barras</Label>
                <div className="relative">
                  <Input
                    id="barcode"
                    name="barcode"
                    value={formData.barcode}
                    onChange={handleInputChange}
                    placeholder="7501234567890"
                    className="pr-10"
                  />
                  <Barcode className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryId">Categoria</Label>
                <select
                  id="categoryId"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 rounded-md border bg-background"
                >
                  <option value="">Seleccionar...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Producto *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Nombre del producto"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripcion</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Descripcion del producto..."
                className="w-full min-h-[80px] px-3 py-2 rounded-md border bg-background resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Precios
            </CardTitle>
            <CardDescription>Costos y precios de venta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="costPrice">Precio de Costo</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="costPrice"
                    name="costPrice"
                    type="number"
                    step="0.01"
                    value={formData.costPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="pl-7"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="retailPrice">Precio de Venta *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="retailPrice"
                    name="retailPrice"
                    type="number"
                    step="0.01"
                    value={formData.retailPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="pl-7"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxPercentage">IVA (%)</Label>
                <Input
                  id="taxPercentage"
                  name="taxPercentage"
                  type="number"
                  value={formData.taxPercentage}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {formData.costPrice && formData.retailPrice && (
              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-sm text-green-600 dark:text-green-400">
                  Margen de ganancia: {Math.round(((parseFloat(formData.retailPrice) - parseFloat(formData.costPrice)) / parseFloat(formData.costPrice)) * 100)}%
                  ({((parseFloat(formData.retailPrice) - parseFloat(formData.costPrice))).toFixed(2)} por unidad)
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isTaxable"
                  checked={formData.isTaxable}
                  onChange={handleInputChange}
                  className="rounded"
                />
                <span className="text-sm">Aplica IVA</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isReturnable"
                  checked={formData.isReturnable}
                  onChange={handleInputChange}
                  className="rounded"
                />
                <span className="text-sm">Aceptar devoluciones</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Stock */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Boxes className="h-5 w-5" />
              Inventario Inicial
            </CardTitle>
            <CardDescription>Stock y ubicacion inicial</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="initialStock">Stock Inicial</Label>
                <Input
                  id="initialStock"
                  name="initialStock"
                  type="number"
                  value={formData.initialStock}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock">Stock Minimo</Label>
                <Input
                  id="minStock"
                  name="minStock"
                  type="number"
                  value={formData.minStock}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="locationId">Ubicacion</Label>
                <select
                  id="locationId"
                  name="locationId"
                  value={formData.locationId}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 rounded-md border bg-background"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="requiresSerial"
                  checked={formData.requiresSerial}
                  onChange={handleInputChange}
                  className="rounded"
                />
                <span className="text-sm">Requiere numero de serie</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="requiresLot"
                  checked={formData.requiresLot}
                  onChange={handleInputChange}
                  className="rounded"
                />
                <span className="text-sm">Requiere control de lotes</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Dynamic Attributes by Business Type */}
        {dynamicFields.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Atributos Especificos
              </CardTitle>
              <CardDescription>
                Campos especiales para {tenantAuth.tenant?.businessType}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dynamicFields.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name}>
                      {field.label} {field.required && '*'}
                    </Label>
                    {field.type === 'select' ? (
                      <select
                        id={field.name}
                        value={attributes[field.name] || ''}
                        onChange={(e) => handleAttributeChange(field.name, e.target.value)}
                        className="w-full h-10 px-3 rounded-md border bg-background"
                        required={field.required}
                      >
                        <option value="">Seleccionar...</option>
                        {field.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {temperatureLabels[opt] || genderLabels[opt] || seasonLabels[opt] || opt}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={attributes[field.name] || false}
                          onChange={(e) => handleAttributeChange(field.name, e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">Si</span>
                      </label>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        id={field.name}
                        value={attributes[field.name] || ''}
                        onChange={(e) => handleAttributeChange(field.name, e.target.value)}
                        className="w-full min-h-[60px] px-3 py-2 rounded-md border bg-background resize-none"
                        required={field.required}
                      />
                    ) : (
                      <Input
                        id={field.name}
                        type={field.type}
                        value={attributes[field.name] || ''}
                        onChange={(e) => handleAttributeChange(field.name, e.target.value)}
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <Link href="/inventory/advanced" className="flex-1">
            <Button variant="outline" className="w-full" type="button">
              Cancelar
            </Button>
          </Link>
          <Button type="submit" className="flex-1 gap-2" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
          </Button>
        </div>
      </form>
    </div>
  );
}

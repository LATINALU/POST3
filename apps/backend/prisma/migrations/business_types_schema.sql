-- ============================================
-- SISTEMA DE GIROS DE NEGOCIO CON CARACTERÍSTICAS ESPECÍFICAS
-- ============================================

-- 1. TABLA DE GIROS DE NEGOCIO
CREATE TABLE IF NOT EXISTS business_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7),
    
    -- Características habilitadas por defecto
    enabled_features JSONB DEFAULT '[]',
    required_features JSONB DEFAULT '[]',
    
    -- Configuración específica
    config_template JSONB DEFAULT '{}',
    
    created_at TIMESTAMP DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 2. INSERCIÓN DE GIROS DE NEGOCIO PREDEFINIDOS
INSERT INTO business_types (code, name, description, icon, color, enabled_features, required_features) VALUES
-- 🍽️ Restaurante / Comida
('restaurant', 'Restaurante / Comida', 'Restaurantes, cafeterías, fondas, taquerías, cocinas económicas', '🍽️', '#EF4444',
 '["tables", "orders", "kitchen", "reservations", "split_bills", "modifiers", "menu_categories", "table_management"]',
 '["tables", "orders"]'),
 
-- 🛒 Abarrotes / Tienda
('grocery', 'Abarrotes / Tienda', 'Tiendas de abarrotes, minisuper, misceláneas', '🛒', '#10B981',
 '["barcode", "inventory", "expiry_dates", "lot_tracking", "bulk_pricing", "supplier_management"]',
 '["barcode", "inventory"]'),
 
-- 🔧 Ferretería
('hardware', 'Ferretería', 'Ferreterías, tlapalerías, materiales de construcción', '🔧', '#F59E0B',
 '["pieces", "measurements", "special_cuts", "inventory", "material_types", "unit_conversion"]',
 '["inventory"]'),
 
-- 👕 Ropa y Calzado
('clothing', 'Ropa y Calzado', 'Tiendas de ropa, zapaterías, boutiques', '👕', '#8B5CF6',
 '["sizes", "colors", "seasons", "inventory", "size_charts", "fashion_categories"]',
 '["sizes", "colors", "inventory"]'),
 
-- 🧹 Productos de Limpieza
('cleaning', 'Productos de Limpieza', 'Tiendas de limpieza, químicos, detergentes a granel', '🧹', '#06B6D4',
 '["bulk_sales", "containers", "inventory", "chemical_types", "safety_labels"]',
 '["inventory"]'),
 
-- 📱 Electrónica / Celulares
('electronics', 'Electrónica / Celulares', 'Tiendas de electrónica, accesorios, reparaciones', '📱', '#3B82F6',
 '["warranties", "repairs", "inventory", "serial_tracking", "device_models", "accessories"]',
 '["inventory"]'),
 
-- 📚 Papelería
('stationery', 'Papelería', 'Papelerías, copias, impresiones, útiles escolares', '📚', '#EC4899',
 '["printing_services", "copies", "inventory", "paper_sizes", "printing_options"]',
 '["inventory"]'),
 
-- 💄 Belleza / Estética
('beauty', 'Belleza / Estética', 'Estéticas, salones de belleza, cosméticos', '💄', '#F43F5E',
 '["appointments", "services", "inventory", "client_history", "service_categories"]',
 '["inventory", "appointments"]'),
 
-- 🥖 Panadería / Pastelería
('bakery', 'Panadería / Pastelería', 'Panaderías, pastelerías, reposterías', '🥖', '#D97706',
 '["daily_production", "special_orders", "inventory", "recipe_management", "production_batches"]',
 '["inventory"]'),
 
-- 💊 Farmacia (Sin receta)
('pharmacy', 'Farmacia (Sin receta)', 'Productos OTC, vitaminas, cuidado personal', '💊', '#10B981',
 '["lot_control", "expiry_dates", "inventory", "medical_categories", "prescription_tracking"]',
 '["inventory", "lot_control"]'),
 
-- 🏪 Negocio General
('general', 'Negocio General', 'Cualquier tipo de negocio con venta de productos', '🏪', '#6B7280',
 '["inventory", "sales", "basic_categories", "customer_management"]',
 '["inventory"]')
ON CONFLICT (code) DO NOTHING;

-- 3. ACTUALIZAR TABLA TENANTS PARA INCLUIR GIRO
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS business_type_code VARCHAR(50) REFERENCES business_types(code);
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS enabled_features JSONB DEFAULT '[]';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS business_config JSONB DEFAULT '{}';

-- 4. CATEGORÍAS POR DEFECTO POR GIRO
CREATE TABLE IF NOT EXISTS default_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_type_code VARCHAR(50) REFERENCES business_types(code),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    sort_order INTEGER DEFAULT 0
);

-- Insertar categorías para cada giro
-- Restaurante
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('restaurant', 'Entradas', 'Platillos para comenzar', '🥗', 1),
('restaurant', 'Platos Fuertes', 'Platillos principales', '🍖', 2),
('restaurant', 'Postres', 'Dulces y postres', '🍰', 3),
('restaurant', 'Bebidas', 'Bebidas y refrescos', '🥤', 4),
('restaurant', 'Acompañamientos', 'Guarniciones y extras', '🍟', 5),
('restaurant', 'Especiales', 'Platillos especiales del día', '⭐', 6)
ON CONFLICT DO NOTHING;

-- Abarrotes
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('grocery', 'Lácteos', 'Leche, queso, yogurth', '🥛', 1),
('grocery', 'Carnes', 'Carnes y embutidos', '🥩', 2),
('grocery', 'Frutas y Verduras', 'Frutas y verduras frescas', '🥦', 3),
('grocery', 'Abarrotes', 'Productos enlatados y envasados', '🥫', 4),
('grocery', 'Limpieza', 'Productos de limpieza', '🧼', 5),
('grocery', 'Bebidas', 'Refrescos y jugos', '🧃', 6)
ON CONFLICT DO NOTHING;

-- Ferretería
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('hardware', 'Herramientas', 'Herramientas manuales y eléctricas', '🔨', 1),
('hardware', 'Electricidad', 'Material eléctrico y cables', '⚡', 2),
('hardware', 'Fontanería', 'Tuberías y accesorios', '🚰', 3),
('hardware', 'Materiales de Construcción', 'Cemento, varilla, block', '🧱', 4),
('hardware', 'Pinturas', 'Pinturas y accesorios', '🎨', 5),
('hardware', 'Fijaciones', 'Tornillos, clavos, anclas', '📌', 6)
ON CONFLICT DO NOTHING;

-- Ropa y Calzado
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('clothing', 'Camisas', 'Camisas y blusas', '👔', 1),
('clothing', 'Pantalones', 'Pantalones y jeans', '👖', 2),
('clothing', 'Vestidos', 'Vestidos y faldas', '👗', 3),
('clothing', 'Calzado', 'Zapatos y tenis', '👟', 4),
('clothing', 'Accesorios', 'Bolsas, cinturones, joyería', '👜', 5),
('clothing', 'Ropa Deportiva', 'Ropa para deporte', '🏃', 6)
ON CONFLICT DO NOTHING;

-- Productos de Limpieza
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('cleaning', 'Detergentes', 'Detergentes y jabones', '🧴', 1),
('cleaning', 'Desinfectantes', 'Desinfectantes y cloros', '🧪', 2),
('cleaning', 'Aromatizantes', 'Aromatizantes y ambientadores', '🌸', 3),
('cleaning', 'Escobas y Trapeadores', 'Herramientas de limpieza', '🧹', 4),
('cleaning', 'Guantes', 'Guantes de limpieza', '🧤', 5),
('cleaning', 'Químicos', 'Productos químicos especializados', '⚗️', 6)
ON CONFLICT DO NOTHING;

-- Electrónica
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('electronics', 'Celulares', 'Teléfonos móviles', '📱', 1),
('electronics', 'Accesorios', 'Fundas, audífonos, cargadores', '🎧', 2),
('electronics', 'Computadoras', 'Laptops y computadoras', '💻', 3),
('electronics', 'Audio', 'Equipos de sonido', '🔊', 4),
('electronics', 'Video', 'Televisores y proyectores', '📺', 5),
('electronics', 'Videojuegos', 'Consolas y videojuegos', '🎮', 6)
ON CONFLICT DO NOTHING;

-- Papelería
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('stationery', 'Papelería', 'Libretas, plumas, lápices', '📝', 1),
('stationery', 'Impresión', 'Servicios de impresión', '🖨️', 2),
('stationery', 'Copias', 'Servicios de copiado', '📄', 3),
('stationery', 'Útiles Escolares', 'Material para escuela', '📚', 4),
('stationery', 'Oficina', 'Artículos de oficina', '📎', 5),
('stationery', 'Arte', 'Material para arte y manualidades', '🎨', 6)
ON CONFLICT DO NOTHING;

-- Belleza
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('beauty', 'Cuidado Facial', 'Productos para el rostro', '💆', 1),
('beauty', 'Cuidado Capilar', 'Productos para el cabello', '💇', 2),
('beauty', 'Maquillaje', 'Cosméticos y maquillaje', '💄', 3),
('beauty', 'Uñas', 'Productos para uñas', '💅', 4),
('beauty', 'Perfumería', 'Perfumes y fragancias', '🌺', 5),
('beauty', 'Tratamientos', 'Servicios de belleza', '✨', 6)
ON CONFLICT DO NOTHING;

-- Panadería
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('bakery', 'Pan', 'Pan fresco y de caja', '🍞', 1),
('bakery', 'Pasteles', 'Pasteles y tortas', '🎂', 2),
('bakery', 'Galletas', 'Galletas y pan dulce', '🍪', 3),
('bakery', 'Postres', 'Postres y dulces', '🍮', 4),
('bakery', 'Bollos', 'Bollos y panecillos', '🥐', 5),
('bakery', 'Tartas', 'Tartas y pays', '🥧', 6)
ON CONFLICT DO NOTHING;

-- Farmacia
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('pharmacy', 'Medicamentos', 'Medicamentos OTC', '💊', 1),
('pharmacy', 'Cuidado Personal', 'Productos de higiene', '🧴', 2),
('pharmacy', 'Vitaminas', 'Vitaminas y suplementos', '💊', 3),
('pharmacy', 'Primeros Auxilios', 'Material de curación', '🩹', 4),
('pharmacy', 'Equipo Médico', 'Termómetros, tensiómetros', '🩺', 5),
('pharmacy', 'Bebé', 'Productos para bebé', '👶', 6)
ON CONFLICT DO NOTHING;

-- Negocio General
INSERT INTO default_categories (business_type_code, name, description, icon, sort_order) VALUES
('general', 'Productos', 'Productos generales', '📦', 1),
('general', 'Servicios', 'Servicios ofrecidos', '🛠️', 2),
('general', 'Varios', 'Productos varios', '📋', 3),
('general', 'Promociones', 'Productos en promoción', '🏷️', 4)
ON CONFLICT DO NOTHING;

-- 5. FEATURES DISPONIBLES
CREATE TABLE IF NOT EXISTS available_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    category VARCHAR(50),
    required_permissions JSONB DEFAULT '[]',
    
    created_at TIMESTAMP DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Insertar todas las features disponibles
INSERT INTO available_features (code, name, description, icon, category) VALUES
-- Características de Restaurante
('tables', 'Gestión de Mesas', 'Control de mesas y estado', '🍽️', 'restaurant'),
('orders', 'Comandas', 'Sistema de órdenes', '📝', 'restaurant'),
('kitchen', 'Pantalla de Cocina', 'Visualización para cocina', '👨‍🍳', 'restaurant'),
('reservations', 'Reservaciones', 'Sistema de reservas', '📅', 'restaurant'),
('split_bills', 'Dividir Cuentas', 'División de cuentas', '💰', 'restaurant'),
('modifiers', 'Modificadores', 'Personalización de platillos', '⚙️', 'restaurant'),

-- Características de Inventario
('barcode', 'Código de Barras', 'Escaneo de códigos', '📊', 'inventory'),
('inventory', 'Inventario', 'Control de existencias', '📦', 'inventory'),
('expiry_dates', 'Fechas de Caducidad', 'Control de caducidad', '📅', 'inventory'),
('lot_tracking', 'Seguimiento de Lotes', 'Rastreo por lotes', '🏷️', 'inventory'),
('bulk_pricing', 'Precios al Mayoreo', 'Precios por volumen', '📈', 'inventory'),
('supplier_management', 'Proveedores', 'Gestión de proveedores', '🚚', 'inventory'),

-- Características Específicas
('pieces', 'Piezas y Medidas', 'Control por piezas', '📏', 'specific'),
('measurements', 'Mediciones', 'Sistema de medidas', '📐', 'specific'),
('special_cuts', 'Cortes Especiales', 'Cortes personalizados', '✂️', 'specific'),
('sizes', 'Tallas', 'Sistema de tallas', '📏', 'specific'),
('colors', 'Colores', 'Control de colores', '🎨', 'specific'),
('seasons', 'Temporadas', 'Control por temporada', '🌤️', 'specific'),
('bulk_sales', 'Venta a Granel', 'Venta por peso/volumen', '⚖️', 'specific'),
('containers', 'Envases', 'Control de envases', '🧴', 'specific'),
('warranties', 'Garantías', 'Gestión de garantías', '🛡️', 'specific'),
('repairs', 'Reparaciones', 'Servicio de reparaciones', '🔧', 'specific'),
('printing_services', 'Servicios de Impresión', 'Impresión y copiado', '🖨️', 'specific'),
('copies', 'Copias', 'Servicio de copias', '📄', 'specific'),
('appointments', 'Citas', 'Sistema de citas', '📅', 'specific'),
('services', 'Servicios', 'Gestión de servicios', '💼', 'specific'),
('daily_production', 'Producción Diaria', 'Control de producción', '🏭', 'specific'),
('special_orders', 'Pedidos Especiales', 'Órdenes personalizadas', '🎯', 'specific'),
('lot_control', 'Control de Lotes', 'Gestión de lotes', '🏷️', 'specific'),
('menu_categories', 'Categorías de Menú', 'Organización del menú', '📋', 'specific'),
('table_management', 'Gestión de Mesas', 'Organización de mesas', '🍽️', 'specific')
ON CONFLICT (code) DO NOTHING;

-- 6. ÍNDICES PARA OPTIMIZACIÓN
CREATE INDEX IF NOT EXISTS idx_business_types_code ON business_types(code);
CREATE INDEX IF NOT EXISTS idx_business_types_active ON business_types(is_active);
CREATE INDEX IF NOT EXISTS idx_default_categories_business_type ON default_categories(business_type_code);
CREATE INDEX IF NOT EXISTS idx_available_features_code ON available_features(code);
CREATE INDEX IF NOT EXISTS idx_available_features_category ON available_features(category);
CREATE INDEX IF NOT EXISTS idx_tenants_business_type ON tenants(business_type_code);

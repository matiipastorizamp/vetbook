-- VetBook Database Schema
-- Pegar en Supabase SQL Editor y ejecutar

-- ============================================
-- TABLAS
-- ============================================

-- 1. owners (dueños de mascotas, vinculados a Supabase Auth)
CREATE TABLE owners (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  telefono TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. clinicas
CREATE TABLE clinicas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nombre TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  descripcion TEXT,
  direccion TEXT,
  ciudad TEXT,
  telefono TEXT,
  foto_url TEXT,
  activa BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. servicios
CREATE TABLE servicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id UUID REFERENCES clinicas(id) ON DELETE CASCADE NOT NULL,
  nombre TEXT NOT NULL,
  duracion_min INT DEFAULT 30 CHECK (duracion_min > 0),
  precio DECIMAL(8,2) CHECK (precio >= 0),
  activo BOOLEAN DEFAULT true
);

-- 4. slots (disponibilidad)
CREATE TABLE slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id UUID REFERENCES clinicas(id) ON DELETE CASCADE NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  disponible BOOLEAN DEFAULT true,
  UNIQUE (clinica_id, fecha, hora_inicio)
);

-- 5. mascotas
CREATE TABLE mascotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES owners(id) ON DELETE CASCADE NOT NULL,
  nombre TEXT NOT NULL,
  especie TEXT CHECK (especie IN ('Perro', 'Gato', 'Otro')),
  raza TEXT,
  fecha_nacimiento DATE,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. citas
CREATE TABLE citas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mascota_id UUID REFERENCES mascotas(id) ON DELETE RESTRICT NOT NULL,
  slot_id UUID REFERENCES slots(id) ON DELETE RESTRICT NOT NULL,
  servicio_id UUID REFERENCES servicios(id) ON DELETE RESTRICT NOT NULL,
  clinica_id UUID REFERENCES clinicas(id) ON DELETE RESTRICT NOT NULL,
  estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
  notas_cliente TEXT,
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (slot_id)  -- un slot solo puede tener una cita activa
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE mascotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE citas ENABLE ROW LEVEL SECURITY;

-- Owners: solo ven y editan su propio perfil
CREATE POLICY "owner_self" ON owners
  FOR ALL USING (auth.uid() = id);

-- Clinicas: lectura pública de activas, escritura solo del dueño
CREATE POLICY "clinicas_public_read" ON clinicas
  FOR SELECT USING (activa = true);

CREATE POLICY "clinicas_owner_all" ON clinicas
  FOR ALL USING (auth.uid() = owner_id);

-- Servicios: lectura pública via clínica activa, escritura del dueño
CREATE POLICY "servicios_public_read" ON servicios
  FOR SELECT USING (
    clinica_id IN (SELECT id FROM clinicas WHERE activa = true)
  );

CREATE POLICY "servicios_owner_all" ON servicios
  FOR ALL USING (
    clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
  );

-- Slots: lectura pública de clínicas activas, escritura del dueño
CREATE POLICY "slots_public_read" ON slots
  FOR SELECT USING (
    clinica_id IN (SELECT id FROM clinicas WHERE activa = true)
  );

CREATE POLICY "slots_owner_all" ON slots
  FOR ALL USING (
    clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
  );

-- Mascotas: solo el dueño
CREATE POLICY "mascotas_owner_all" ON mascotas
  FOR ALL USING (auth.uid() = owner_id);

-- Citas: dueño ve las de sus mascotas, clínica ve las de su clínica
CREATE POLICY "citas_owner_read" ON citas
  FOR SELECT USING (
    mascota_id IN (SELECT id FROM mascotas WHERE owner_id = auth.uid())
  );

CREATE POLICY "citas_owner_insert" ON citas
  FOR INSERT WITH CHECK (
    mascota_id IN (SELECT id FROM mascotas WHERE owner_id = auth.uid())
  );

CREATE POLICY "citas_clinica_read" ON citas
  FOR SELECT USING (
    clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
  );

CREATE POLICY "citas_clinica_update" ON citas
  FOR UPDATE USING (
    clinica_id IN (SELECT id FROM clinicas WHERE owner_id = auth.uid())
  );

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX idx_clinicas_slug ON clinicas(slug);
CREATE INDEX idx_clinicas_ciudad ON clinicas(ciudad) WHERE activa = true;
CREATE INDEX idx_slots_clinica_fecha ON slots(clinica_id, fecha);
CREATE INDEX idx_slots_disponibles ON slots(clinica_id, fecha) WHERE disponible = true;
CREATE INDEX idx_citas_clinica ON citas(clinica_id, created_at DESC);
CREATE INDEX idx_citas_mascota ON citas(mascota_id);
CREATE INDEX idx_citas_reminder ON citas(reminder_sent, estado) WHERE reminder_sent = false;

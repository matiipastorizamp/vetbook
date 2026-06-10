import type { Clinica, Slot, Cita, Mascota, Owner } from '../types'

// ============================================================
// DEMO DATA — borrar cuando se conecte Supabase real
// ============================================================

export const mockOwner: Owner = {
  id: 'owner-1',
  nombre: 'María García',
  telefono: '+34 612 345 678',
}

export const mockOwner2: Owner = {
  id: 'owner-2',
  nombre: 'Carlos Martínez',
  telefono: '+34 634 987 654',
}

// ============================================================
// CLÍNICAS
// ============================================================

export const mockClinics: Clinica[] = [
  {
    id: 'clinica-1',
    nombre: 'Clínica Veterinaria Can Pep',
    slug: 'can-pep',
    descripcion: 'Clínica veterinaria familiar en el corazón de Palma. Más de 15 años cuidando a tus mascotas con amor y profesionalismo. Especialistas en medicina preventiva y cirugía.',
    direccion: 'Carrer de Sant Miquel, 12, Palma',
    ciudad: 'Palma',
    telefono: '+34 971 234 567',
    foto_url: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
      { id: 's2', clinica_id: 'clinica-1', nombre: 'Vacunación anual', duracion_min: 20, precio: 38, activo: true },
      { id: 's3', clinica_id: 'clinica-1', nombre: 'Peluquería canina', duracion_min: 60, precio: 55, activo: true },
      { id: 's4', clinica_id: 'clinica-1', nombre: 'Análisis de sangre', duracion_min: 15, precio: 65, activo: true },
      { id: 's5', clinica_id: 'clinica-1', nombre: 'Desparasitación', duracion_min: 15, precio: 28, activo: true },
      { id: 's6', clinica_id: 'clinica-1', nombre: 'Limpieza dental', duracion_min: 45, precio: 85, activo: true },
    ],
  },
  {
    id: 'clinica-2',
    nombre: 'Veterinaria Bonanova',
    slug: 'bonanova',
    descripcion: 'Especialistas en medicina felina y canina con urgencias 24h. Contamos con el equipamiento diagnóstico más avanzado de Mallorca: ecografía, radiografía digital y endoscopia.',
    direccion: 'Avinguda de la Bonanova, 45, Palma',
    ciudad: 'Palma',
    telefono: '+34 971 345 678',
    foto_url: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's7', clinica_id: 'clinica-2', nombre: 'Consulta general', duracion_min: 30, precio: 52, activo: true },
      { id: 's8', clinica_id: 'clinica-2', nombre: 'Ecografía abdominal', duracion_min: 45, precio: 90, activo: true },
      { id: 's9', clinica_id: 'clinica-2', nombre: 'Cirugía menor', duracion_min: 90, precio: 180, activo: true },
      { id: 's10', clinica_id: 'clinica-2', nombre: 'Radiografía', duracion_min: 30, precio: 75, activo: true },
      { id: 's11', clinica_id: 'clinica-2', nombre: 'Urgencias', duracion_min: 30, precio: 90, activo: true },
    ],
  },
  {
    id: 'clinica-3',
    nombre: 'Centre Veterinari Inca',
    slug: 'inca-vet',
    descripcion: 'Tu clínica de confianza en el corazón de Inca desde 2008. Atención personalizada para cada mascota, con seguimiento individualizado y un equipo humano excepcional.',
    direccion: 'Carrer Major, 78, Inca',
    ciudad: 'Inca',
    telefono: '+34 971 456 789',
    foto_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's12', clinica_id: 'clinica-3', nombre: 'Consulta general', duracion_min: 30, precio: 40, activo: true },
      { id: 's13', clinica_id: 'clinica-3', nombre: 'Desparasitación', duracion_min: 20, precio: 28, activo: true },
      { id: 's14', clinica_id: 'clinica-3', nombre: 'Vacunación', duracion_min: 20, precio: 35, activo: true },
      { id: 's15', clinica_id: 'clinica-3', nombre: 'Microchip', duracion_min: 15, precio: 22, activo: true },
    ],
  },
  {
    id: 'clinica-4',
    nombre: 'Clínica Veterinaria Alcúdia',
    slug: 'alcudia-vet',
    descripcion: 'Servicio veterinario integral en el norte de Mallorca. Especialistas en animales exóticos y aves. Servicio de hospitalización y cuidados intensivos disponible.',
    direccion: 'Carrer del Moll, 23, Alcúdia',
    ciudad: 'Alcúdia',
    telefono: '+34 971 567 890',
    foto_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's16', clinica_id: 'clinica-4', nombre: 'Consulta general', duracion_min: 30, precio: 44, activo: true },
      { id: 's17', clinica_id: 'clinica-4', nombre: 'Animales exóticos', duracion_min: 45, precio: 65, activo: true },
      { id: 's18', clinica_id: 'clinica-4', nombre: 'Microchip', duracion_min: 15, precio: 22, activo: true },
      { id: 's19', clinica_id: 'clinica-4', nombre: 'Hospitalización (día)', duracion_min: 0, precio: 55, activo: true },
    ],
  },
  {
    id: 'clinica-5',
    nombre: 'Veterinari Sóller',
    slug: 'soller-vet',
    descripcion: 'Pequeña clínica con gran corazón en el Valle de los Naranjos. Trato cercano y familiar para tus mascotas. Servicio de visita a domicilio disponible en la comarca.',
    direccion: 'Plaça de la Constitució, 4, Sóller',
    ciudad: 'Sóller',
    telefono: '+34 971 678 901',
    foto_url: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's20', clinica_id: 'clinica-5', nombre: 'Consulta general', duracion_min: 30, precio: 42, activo: true },
      { id: 's21', clinica_id: 'clinica-5', nombre: 'Visita a domicilio', duracion_min: 60, precio: 75, activo: true },
      { id: 's22', clinica_id: 'clinica-5', nombre: 'Vacunación', duracion_min: 20, precio: 36, activo: true },
    ],
  },
  {
    id: 'clinica-6',
    nombre: 'AniVet Manacor',
    slug: 'anivet-manacor',
    descripcion: 'Centro veterinario de referencia en el levante mallorquín. Equipo de 6 veterinarios especializados. Guardias nocturnas y servicio de urgencias las 24 horas.',
    direccion: 'Avinguda del Parc, 15, Manacor',
    ciudad: 'Manacor',
    telefono: '+34 971 789 012',
    foto_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&auto=format&fit=crop',
    activa: true,
    servicios: [
      { id: 's23', clinica_id: 'clinica-6', nombre: 'Consulta general', duracion_min: 30, precio: 48, activo: true },
      { id: 's24', clinica_id: 'clinica-6', nombre: 'Cirugía ortopédica', duracion_min: 120, precio: 350, activo: true },
      { id: 's25', clinica_id: 'clinica-6', nombre: 'Dermatología', duracion_min: 45, precio: 70, activo: true },
      { id: 's26', clinica_id: 'clinica-6', nombre: 'Cardiología', duracion_min: 60, precio: 110, activo: true },
      { id: 's27', clinica_id: 'clinica-6', nombre: 'Oncología', duracion_min: 60, precio: 95, activo: true },
    ],
  },
]

// ============================================================
// SLOTS — próximos 7 días para todas las clínicas
// ============================================================

function generarSlots(clinicaId: string, startIdx: number): Slot[] {
  const slots: Slot[] = []
  const horas = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30', '17:00', '17:30']
  for (let d = 0; d < 7; d++) {
    const date = new Date()
    date.setDate(date.getDate() + d)
    if (date.getDay() === 0) continue // sin domingos
    const dateStr = date.toISOString().split('T')[0]
    horas.forEach((h, i) => {
      // Algunos slots ocupados de forma realista (más ocupados por la mañana)
      const ocupado = (d === 0 && i < 4) || (d === 1 && i < 2) || (d === 2 && i === 1)
      slots.push({
        id: `slot-${clinicaId}-${d}-${i}-${startIdx}`,
        clinica_id: clinicaId,
        fecha: dateStr,
        hora_inicio: h,
        disponible: !ocupado,
      })
    })
  }
  return slots
}

export const mockSlots: Slot[] = [
  ...generarSlots('clinica-1', 0),
  ...generarSlots('clinica-2', 100),
  ...generarSlots('clinica-3', 200),
  ...generarSlots('clinica-4', 300),
]

// ============================================================
// MASCOTAS
// ============================================================

export const mockMascotas: Mascota[] = [
  {
    id: 'mascota-1',
    owner_id: 'owner-1',
    nombre: 'Rocky',
    especie: 'Perro',
    raza: 'Labrador Retriever',
    fecha_nacimiento: '2020-03-15',
    notas: 'Alérgico al pollo. Muy nervioso en la consulta, traer golosinas.',
    foto_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&h=200&auto=format&fit=crop',
  },
  {
    id: 'mascota-2',
    owner_id: 'owner-1',
    nombre: 'Luna',
    especie: 'Gato',
    raza: 'Europeo común',
    fecha_nacimiento: '2021-08-22',
    notas: '',
  },
  {
    id: 'mascota-3',
    owner_id: 'owner-1',
    nombre: 'Nala',
    especie: 'Perro',
    raza: 'Golden Retriever',
    fecha_nacimiento: '2019-11-05',
    notas: 'Displasia de cadera. Seguimiento cada 6 meses.',
  },
]

// ============================================================
// CITAS — mix de estados para el Dashboard
// ============================================================

const hoy = new Date()
const manana = new Date(hoy); manana.setDate(hoy.getDate() + 1)
const pasadomanana = new Date(hoy); pasadomanana.setDate(hoy.getDate() + 2)
const ayer = new Date(hoy); ayer.setDate(hoy.getDate() - 1)

function fmt(d: Date) { return d.toISOString().split('T')[0] }

export const mockCitas: Cita[] = [
  // HOY — confirmada
  {
    id: 'cita-1',
    mascota_id: 'mascota-1',
    slot_id: 'slot-clinica-1-0-0-0',
    servicio_id: 's1',
    clinica_id: 'clinica-1',
    estado: 'confirmada',
    notas_cliente: 'Llevar cartilla de vacunas',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[0],
    servicio: { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
    slot: { id: 'slot-c1-hoy-1', clinica_id: 'clinica-1', fecha: fmt(hoy), hora_inicio: '09:00', disponible: false },
    owner: mockOwner,
  },
  // HOY — pendiente
  {
    id: 'cita-2',
    mascota_id: 'mascota-2',
    slot_id: 'slot-c1-hoy-2',
    servicio_id: 's2',
    clinica_id: 'clinica-1',
    estado: 'pendiente',
    notas_cliente: '',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[1],
    servicio: { id: 's2', clinica_id: 'clinica-1', nombre: 'Vacunación anual', duracion_min: 20, precio: 38, activo: true },
    slot: { id: 'slot-c1-hoy-2', clinica_id: 'clinica-1', fecha: fmt(hoy), hora_inicio: '10:00', disponible: false },
    owner: mockOwner,
  },
  // HOY — pendiente de otro cliente
  {
    id: 'cita-3',
    mascota_id: 'mascota-3',
    slot_id: 'slot-c1-hoy-3',
    servicio_id: 's6',
    clinica_id: 'clinica-1',
    estado: 'pendiente',
    notas_cliente: 'Primera limpieza dental. No ha comido esta mañana.',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[2],
    servicio: { id: 's6', clinica_id: 'clinica-1', nombre: 'Limpieza dental', duracion_min: 45, precio: 85, activo: true },
    slot: { id: 'slot-c1-hoy-3', clinica_id: 'clinica-1', fecha: fmt(hoy), hora_inicio: '11:30', disponible: false },
    owner: mockOwner2,
  },
  // HOY — confirmada tarde
  {
    id: 'cita-4',
    mascota_id: 'mascota-1',
    slot_id: 'slot-c1-hoy-4',
    servicio_id: 's4',
    clinica_id: 'clinica-1',
    estado: 'confirmada',
    notas_cliente: '',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[0],
    servicio: { id: 's4', clinica_id: 'clinica-1', nombre: 'Análisis de sangre', duracion_min: 15, precio: 65, activo: true },
    slot: { id: 'slot-c1-hoy-4', clinica_id: 'clinica-1', fecha: fmt(hoy), hora_inicio: '16:30', disponible: false },
    owner: mockOwner,
  },
  // MAÑANA — pendiente
  {
    id: 'cita-5',
    mascota_id: 'mascota-2',
    slot_id: 'slot-c1-man-1',
    servicio_id: 's5',
    clinica_id: 'clinica-1',
    estado: 'pendiente',
    notas_cliente: 'Viene con su hermana también (misma dueña)',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[1],
    servicio: { id: 's5', clinica_id: 'clinica-1', nombre: 'Desparasitación', duracion_min: 15, precio: 28, activo: true },
    slot: { id: 'slot-c1-man-1', clinica_id: 'clinica-1', fecha: fmt(manana), hora_inicio: '09:30', disponible: false },
    owner: mockOwner,
  },
  // MAÑANA — confirmada
  {
    id: 'cita-6',
    mascota_id: 'mascota-3',
    slot_id: 'slot-c1-man-2',
    servicio_id: 's1',
    clinica_id: 'clinica-1',
    estado: 'confirmada',
    notas_cliente: '',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[2],
    servicio: { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
    slot: { id: 'slot-c1-man-2', clinica_id: 'clinica-1', fecha: fmt(manana), hora_inicio: '11:00', disponible: false },
    owner: mockOwner2,
  },
  // PASADO MAÑANA
  {
    id: 'cita-7',
    mascota_id: 'mascota-1',
    slot_id: 'slot-c1-pm-1',
    servicio_id: 's3',
    clinica_id: 'clinica-1',
    estado: 'pendiente',
    notas_cliente: 'Primer corte — pelo muy largo acumulado',
    created_at: new Date().toISOString(),
    mascota: mockMascotas[0],
    servicio: { id: 's3', clinica_id: 'clinica-1', nombre: 'Peluquería canina', duracion_min: 60, precio: 55, activo: true },
    slot: { id: 'slot-c1-pm-1', clinica_id: 'clinica-1', fecha: fmt(pasadomanana), hora_inicio: '10:00', disponible: false },
    owner: mockOwner,
  },
  // AYER — completada (historial)
  {
    id: 'cita-8',
    mascota_id: 'mascota-1',
    slot_id: 'slot-c1-ayer-1',
    servicio_id: 's2',
    clinica_id: 'clinica-1',
    estado: 'completada',
    notas_cliente: '',
    created_at: ayer.toISOString(),
    mascota: mockMascotas[0],
    servicio: { id: 's2', clinica_id: 'clinica-1', nombre: 'Vacunación anual', duracion_min: 20, precio: 38, activo: true },
    slot: { id: 'slot-c1-ayer-1', clinica_id: 'clinica-1', fecha: fmt(ayer), hora_inicio: '10:00', disponible: false },
    owner: mockOwner,
  },
  // AYER — cancelada (historial)
  {
    id: 'cita-9',
    mascota_id: 'mascota-2',
    slot_id: 'slot-c1-ayer-2',
    servicio_id: 's1',
    clinica_id: 'clinica-1',
    estado: 'cancelada',
    notas_cliente: '',
    created_at: ayer.toISOString(),
    mascota: mockMascotas[1],
    servicio: { id: 's1', clinica_id: 'clinica-1', nombre: 'Consulta general', duracion_min: 30, precio: 45, activo: true },
    slot: { id: 'slot-c1-ayer-2', clinica_id: 'clinica-1', fecha: fmt(ayer), hora_inicio: '16:00', disponible: true },
    owner: mockOwner,
  },
]

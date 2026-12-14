export type ProjectStatus = 'confirmado' | 'no-verificable'
export type BuildingType = 'municipal' | 'barberia' | 'transporte' | 'comercial'

export type Project = {
  id: 'tramites' | 'jcbarber' | 'pasajes' | 'rulito'
  name: string
  shortName: string
  category: string
  description: string
  stack: string[]
  github: string
  demo?: string
  position: [number, number, number]
  accent: string
  building: BuildingType
  status: ProjectStatus
  statusLabel: string
  evidence: string
  previewMode: 'iframe' | 'unavailable'
  previewImage?: string
}

export const projects: Project[] = [
  {
    id: 'tramites',
    name: 'Guía de Trámites de Baradero',
    shortName: 'Trámites',
    category: 'Servicio municipal',
    description: 'Proyecto indicado por el usuario para representar servicios y trámites de Baradero.',
    stack: [],
    github: 'https://github.com/Desarrrollobaradero/guia-tramites-Baradero',
    position: [-4.3, 0.2, -1.8],
    accent: '#7eb8ff',
    building: 'municipal',
    status: 'no-verificable',
    statusLabel: 'Repositorio no verificable ahora',
    evidence: 'El enlace suministrado devuelve 404 en la API pública de GitHub. No se agregan tecnologías, imágenes ni demo inventadas.',
    previewMode: 'unavailable',
  },
  {
    id: 'jcbarber',
    name: 'JC Barber',
    shortName: 'JC Barber',
    category: 'Experiencia web · publicado',
    description: 'Barbería argentina a domicilio, con galería, solicitud de turnos por WhatsApp y un flujo opcional de reservas con Supabase.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Supabase'],
    github: 'https://github.com/santiagogrispo7-cpu/jcbarber',
    demo: 'https://jcbarber.vercel.app',
    position: [4.15, 0.2, -1.5],
    accent: '#e9bf82',
    building: 'barberia',
    status: 'confirmado',
    statusLabel: 'Repositorio y página publicados',
    evidence: 'README y página pública consultados. La interfaz real declara HTML, CSS y JavaScript, fotografías y logo proporcionados, con flujo de WhatsApp.',
    previewMode: 'iframe',
    previewImage: 'https://raw.githubusercontent.com/santiagogrispo7-cpu/jcbarber/develop/fotobarber.jpeg',
  },
  {
    id: 'pasajes',
    name: 'Sistema de Pasajes Municipal',
    shortName: 'Pasajes',
    category: 'Transporte municipal',
    description: 'Proyecto indicado por el usuario para representar un sistema municipal de pasajes y servicios de transporte.',
    stack: [],
    github: 'https://github.com/Municipalidad-de-Baradero/Sistema-de-Pasajes-Municipal',
    position: [-4.05, 0.2, 2.9],
    accent: '#a0d8c9',
    building: 'transporte',
    status: 'no-verificable',
    statusLabel: 'Repositorio no verificable ahora',
    evidence: 'El enlace suministrado devuelve 404 en la API pública de GitHub. No se atribuye trabajo individual ni se simula una demostración.',
    previewMode: 'unavailable',
  },
  {
    id: 'rulito',
    name: 'Rulito Alfajores Artesanales',
    shortName: 'Rulito',
    category: 'Emprendimiento · e-commerce',
    description: 'Proyecto indicado por el usuario para representar el local digital de Rulito Alfajores Artesanales.',
    stack: [],
    github: 'https://github.com/santiagogrispo7-cpu/Rulito-alfajores-artesanales',
    position: [3.9, 0.2, 2.9],
    accent: '#e4a77a',
    building: 'comercial',
    status: 'no-verificable',
    statusLabel: 'Repositorio no verificable ahora',
    evidence: 'El enlace suministrado devuelve 404 en la API pública de GitHub. La identidad visual queda pendiente de consultar el repositorio real.',
    previewMode: 'unavailable',
  },
]

export const plannedZones = [
  { id: 'about', label: 'Sobre mí', position: [-0.2, 0, 5.7] as [number, number, number], color: '#d7ff5f' },
  { id: 'services', label: 'Servicios', position: [0, 0, -5.4] as [number, number, number], color: '#c695ff' },
  { id: 'contact', label: 'Contacto', position: [0, 0, 5.4] as [number, number, number], color: '#68ead0' },
]

export const githubProfile = 'https://github.com/santiagogrispo7-cpu'

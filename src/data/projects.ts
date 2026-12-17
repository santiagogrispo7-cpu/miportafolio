export type ProjectStatus = 'confirmado' | 'no-verificable'
export type BuildingType = 'municipal' | 'barberia' | 'transporte' | 'comercial'

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export type Project = {
  id: 'tramites' | 'jcbarber' | 'pasajes' | 'rulito'
  name: string
  shortName: string
  category: string
  description: string
  stack: string[]
  github: string
  demo?: string
     logo?: string
     hideBuilding?: boolean
     logoShape?: 'round' | 'wide'
     highlights?: string[]
  position: [number, number, number]
  accent: string
  building: BuildingType
  status: ProjectStatus
  statusLabel: string
  evidence: string
  previewMode: 'iframe' | 'unavailable'
  previewImage?: string
  previewNote?: string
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
    logo: assetUrl('logos/baradero-tramites.svg'),
    position: [-4.3, 0.2, -1.8],
    accent: '#7eb8ff',
    building: 'municipal',
    hideBuilding: true,
    logoShape: 'wide',
    status: 'no-verificable',
    statusLabel: 'Proyecto local · todavía no publicado',
    evidence: 'Proyecto verificado en local (Desktop\\ambiente\\guia-tramites-Baradero): portal municipal CON SUBI. El logo es el isologo oficial de Baradero.',
    previewMode: 'unavailable',
    previewNote: 'El portal de trámites corre en un entorno local y todavía no tiene una página pública para mostrar en la vista previa.',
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
    logo: 'https://raw.githubusercontent.com/santiagogrispo7-cpu/jcbarber/develop/logo.jpg',
    position: [4.15, 0.2, -1.5],
    accent: '#e9bf82',
    building: 'barberia',
    status: 'confirmado',
    statusLabel: 'Página publicada y en funcionamiento',
    evidence: 'README y página pública consultados. La interfaz real declara HTML, CSS y JavaScript, fotografías y logo proporcionados, con flujo de WhatsApp.',
    previewMode: 'iframe',
    previewImage: 'https://raw.githubusercontent.com/santiagogrispo7-cpu/jcbarber/develop/fotobarber.jpeg',
  },
  {
    id: 'pasajes',
    name: 'SITRAM — Sistema Interno de Transporte Municipal',
    shortName: 'SITRAM',
    category: 'Sistema interno · transporte municipal',
    description: 'Sistema Interno de Transporte Municipal (SITRAM) de la Municipalidad de Baradero: boletería digital interna para el transporte interurbano entre Baradero, Alsina y Portela, con control de cupos, flota, tarifas, QR y reportes.',
    stack: ['Python', 'FastAPI', 'MySQL', 'SQLAlchemy', 'FPDF', 'HTML5', 'CSS3', 'JavaScript'],
    highlights: [
      'Reemplaza las planillas de papel por una herramienta web interna para el operador municipal; no es una plataforma de autogestión ni venta pública al pasajero.',
      'Cubre el ciclo completo: flota (Trafic), viajes y localidades, tarifas por tipo de pasajero, venta con asignación de asiento, pagos, validación por QR, PDF (A4/térmico) y envío por correo.',
      'Backend Python con FastAPI, MySQL y SQLAlchemy; contraseñas con bcrypt, tickets con FPDF y correos con smtplib. Frontend en HTML5, CSS3 y JavaScript vanilla con orquestador propio.',
      'Perfiles con permisos diferenciados: ventas/operadores, logística, hacienda/tesorería, administración y control (escaneo QR).',
      'Avances del informe: fundación e interfaces en junio 2026, integración de backend, base de datos y módulos en julio, y sistema 100% operativo con deploy en agosto 2026.',
    ],
    github: 'https://github.com/Municipalidad-de-Baradero/Sistema-de-Pasajes-Municipal',
    logo: assetUrl('logos/sitram.svg'),
    position: [-4.05, 0.2, 2.9],
    accent: '#1d7fd6',
    building: 'transporte',
    hideBuilding: true,
    logoShape: 'round',
    status: 'confirmado',
    statusLabel: 'Sistema publicado y en funcionamiento',
    evidence: 'Sistema publicado y en funcionamiento en la Municipalidad de Baradero. Desarrollado en equipo (Bianca Berayra, Santiago Grispo, Keila Kraus, Valentín Lucero, Facundo Orqueida y Agustina Piñón) a partir de "Informe sitram.docx"; su código no está alojado en el GitHub personal de Santiago.',
    previewMode: 'unavailable',
    previewNote: 'SITRAM está publicado y en funcionamiento como sistema interno de la Municipalidad de Baradero; su acceso está restringido al personal municipal.',
  },
  {
    id: 'rulito',
    name: 'Rulito Alfajores Artesanales',
    shortName: 'Rulito',
    category: 'Emprendimiento · e-commerce · publicado',
    description: 'Tienda online de Rulito Alfajores Artesanales: catálogo de productos, cuentas de usuario, carrito de compras y pedidos por WhatsApp.',
    stack: ['HTML', 'Tailwind CSS', 'JavaScript'],
    github: 'https://github.com/santiagogrispo7-cpu/rulito-alfajores',
    demo: 'https://www.rulito-alfajores-artesanales.com.ar/',
    logo: 'https://raw.githubusercontent.com/santiagogrispo7-cpu/rulito-alfajores/HEAD/images/Logo%20%282%29.png',
    position: [3.9, 0.2, 2.9],
    accent: '#2f57c4',
    building: 'comercial',
    hideBuilding: true,
    status: 'confirmado',
    statusLabel: 'Página publicada y en funcionamiento',
    evidence: 'Sitio oficial publicado en https://www.rulito-alfajores-artesanales.com.ar/ y verificado con respuesta correcta. El logo (círculo azul) se toma del repositorio.',
    previewMode: 'iframe',
  },
]

export const plannedZones = [
  { id: 'about', label: 'Sobre mí', position: [-2.05, 0, 5.35] as [number, number, number], color: '#d7ff5f' },
  { id: 'services', label: 'Servicios', position: [0, 0, -5.4] as [number, number, number], color: '#c695ff' },
  { id: 'contact', label: 'Contacto', position: [2.05, 0, 5.35] as [number, number, number], color: '#68ead0' },
]

export const githubProfile = 'https://github.com/santiagogrispo7-cpu'

export const about = {
  intro: 'Soy Santiago Grispo, tengo 18 años y soy Técnico en Programación. Desarrollo software y soluciones digitales: interfaces web, experiencias interactivas y automatizaciones. Trabajo desde Baradero, Buenos Aires, y me enfoco en convertir ideas en productos claros, útiles y bien hechos.',
  pills: ['Interfaces web', 'Experiencias digitales', 'Automatización'],
}

export const services = [
  { title: 'Interfaces web', description: 'Sitios y aplicaciones claras, rápidas y responsive, pensadas para que tu negocio se entienda y se use sin fricción.' },
  { title: 'Experiencias digitales', description: 'Recorridos interactivos, visualizaciones y piezas web que hacen que una idea se sienta cercana y memorable.' },
  { title: 'Automatización', description: 'Herramientas y flujos que ordenan tareas repetitivas para que puedas dedicar el tiempo a lo importante.' },
]

const whatsappMessage = '¡Hola Santiago! Vi tu portfolio y me gustaría contratarte para un proyecto.'

export const contact = {
  instagramHandle: 'santi_grispo',
  instagramUrl: 'https://www.instagram.com/santi_grispo/',
  whatsappNumber: '3329676310',
  whatsappDisplay: '+54 9 3329676310',
  whatsappMessage,
  whatsappUrl: `https://wa.me/5493329676310?text=${encodeURIComponent(whatsappMessage)}`,
}

import { Proyecto } from '../modelos/proyecto.modelo';

export const proyectosDePrueba: Proyecto[] = [
  {
    id: 1,
    slug: 'gestfin-app-financiera',
    titulo: 'GestFin',
    categoria: 'Diseño',
    ubicacion: 'Guayaquil, Ecuador',
    servicio: 'Design Sprint / Proyecto de Estudio',
    anio: 2026,
    urlImagen: '/Image/ProyectoGestFin/Portada.png', // Cambia esto por la ruta de tu imagen real
    detalle: {
      subtitulo: 'Aplicación intuitiva para la gestión financiera personal',
      descripcion:
        'Una herramienta digital diseñada para ayudar a las personas a tomar el control de su presupuesto mensual, adaptándose tanto a ingresos fijos como variables.',
      contexto:
        'A través de un Design Sprint remoto de 5 días, identifiqué que la principal frustración de los usuarios era la inflexibilidad de las apps actuales frente a los gastos imprevistos. Diseñé GestFin para reducir el estrés económico mediante una interfaz simplificada, categorización rápida y visualización de datos sin fricción.',
      miRol: ['Facilitador / Decisor', 'Diseñador UX/UI'],
      herramientas: ['Figma', 'Notion', 'Miro'],
      cronologia: 'Febrero - Marzo 2026',
      urlEstudioCaso: 'https://www.notion.so/Caso-de-Estudio-App-de-Gesti-n-Financiera-Personal-3187145a0212800aa3bde9a341033f3c?source=copy_link', // Aquí irá tu link de Behance
      textoBotonEstudio: 'Ver caso de estudio',
      galeria: [
        '/Image/ProyectoGestFin/Slice 1.png',
        '/Image/ProyectoGestFin/Slice 2.png',
        '/Image/ProyectoGestFin/Slice 3.png',
        '/Image/ProyectoGestFin/Slice 4.png',
        '/Image/ProyectoGestFin/Slice 5.png'
      ] 
    }
  },
    {
    id: 2,
    slug: 'second-style-app-alquiler',
    titulo: 'Second Style',
    categoria: 'Diseño',
    ubicacion: 'Guayaquil, Ecuador', 
    servicio: 'Design Thinking / Proyecto de Estudio',
    anio: 2024,
    urlImagen: '/Image/ProyectoSecondStyle/Portada.png', 
    detalle: {
      subtitulo: 'App móvil de alquiler de ropa de segunda mano',
      descripcion:
        'Una plataforma diseñada para promover la moda sostenible y reducir el desperdicio textil, permitiendo a los usuarios explorar y alquilar prendas temporalmente.',
      contexto:
        'Mediante investigación cualitativa y cuantitativa, descubrí que la principal motivación de los usuarios es el ahorro y la sostenibilidad, pero se frenan por miedos sobre la higiene y el ajuste de tallas. Diseñé Second Style integrando filtros avanzados, descripciones detalladas de estado/talla y un flujo claro de devolución para brindar total seguridad y confianza.',
      miRol: ['UX/UI Designer', 'UX Researcher'],
      herramientas: ['Figma', 'Maze', 'Miro', 'Canva'], 
      cronologia: '2024',
      urlEstudioCaso: 'https://www.notion.so/Caso-de-Estudio-App-Alquiler-de-Ropa-de-Segunda-Mano-31a7145a021280e7a5aad93b435bc1a6?source=copy_link', 
      textoBotonEstudio: 'Ver caso de estudio en Notion',
      galeria: [
        '/Image/ProyectoSecondStyle/Frame 3.png',
        '/Image/ProyectoSecondStyle/simple.png'
      ] 
    }
  },
  {
    id: 3,
    slug: 'fabric',
    titulo: 'FABRIC™',
    categoria: 'Diseño',
    ubicacion: 'Reino Unido',
    servicio: 'Diseño y Desarrollo',
    anio: 2023,
    urlImagen: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/fabric'
  },
  {
    id: 4,
    slug: 'aanstekelijk',
    titulo: 'Aanstekelijk',
    categoria: 'Diseño',
    ubicacion: 'Países Bajos',
    servicio: 'Diseño y Desarrollo',
    anio: 2023,
    urlImagen: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/aanstekelijk'
  },
  {
    id: 5,
    slug: 'base-create',
    titulo: 'Base Create',
    categoria: 'Diseño',
    ubicacion: 'Hong Kong',
    servicio: 'Diseño y Desarrollo',
    anio: 2023,
    urlImagen: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/base-create'
  },
  {
    id: 6,
    slug: 'atypikal',
    titulo: 'Atypikal',
    categoria: 'Desarrollo',
    ubicacion: 'Estados Unidos',
    servicio: 'Interacción y Desarrollo',
    anio: 2021,
    urlImagen: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/atypikal'
  },
  {
    id: 7,
    slug: 'one-nil',
    titulo: 'One:Nil',
    categoria: 'Desarrollo',
    ubicacion: 'Países Bajos',
    servicio: 'Interacción y Desarrollo',
    anio: 2021,
    urlImagen: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/one-nil'
  },
  {
    id: 8,
    slug: 'andy-hardy',
    titulo: 'Andy Hardy',
    categoria: 'Diseño',
    ubicacion: 'Australia',
    servicio: 'Diseño y Desarrollo',
    anio: 2020,
    urlImagen: 'https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/andy-hardy'
  },
   {
    id: 9,
    slug: 'the-creative',
    titulo: 'The Creative',
    categoria: 'Diseño',
    ubicacion: 'Australia',
    servicio: 'Diseño y Desarrollo',
    anio: 2020,
    urlImagen: 'https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=1200&q=80',
    enlace: 'https://example.com/proyecto/the-creative'
  }
];

export const obtenerProyectoPorSlug = (slug: string): Proyecto | undefined =>
  proyectosDePrueba.find((proyecto) => proyecto.slug === slug);
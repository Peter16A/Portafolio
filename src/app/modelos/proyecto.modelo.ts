export interface ProyectoDetalle {
  subtitulo: string;
  descripcion: string;
  contexto: string;
  miRol: string[];
  herramientas: string[];
  cronologia: string;
  urlEstudioCaso: string;
  textoBotonEstudio?: string;
  galeria: string[];
}

export interface Proyecto {
  id: number;
  slug: string;
  titulo: string;
  categoria: 'Diseño' | 'Desarrollo';
  ubicacion: string;
  servicio: string;
  anio: number;
  urlImagen: string;
  enlace?: string;
  detalle?: ProyectoDetalle;
}
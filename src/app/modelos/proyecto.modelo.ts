export interface Proyecto {
  id: number;
  titulo: string;
  categoria: 'Diseño' | 'Desarrollo';
  ubicacion: string;
  servicio: string;
  anio: number;
  urlImagen: string;
  enlace: string;
}
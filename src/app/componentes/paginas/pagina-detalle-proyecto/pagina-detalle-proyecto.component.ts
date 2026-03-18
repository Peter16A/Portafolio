import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { obtenerProyectoPorSlug, proyectosDePrueba } from '../../../datos/proyectos-prueba.datos';
import { Proyecto } from '../../../modelos/proyecto.modelo';

@Component({
  selector: 'app-pagina-detalle-proyecto',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pagina-detalle-proyecto.component.html',
  styleUrl: './pagina-detalle-proyecto.component.css'
})
export class PaginaDetalleProyectoComponent implements OnInit, OnDestroy {
  proyecto?: Proyecto;
  totalProyectos = proyectosDePrueba.length;
  horaLocal = '';
  siguienteProyecto?: Proyecto;
  parametrosRetorno: { filtro?: 'Todos' | 'Diseño' | 'Desarrollo'; vista?: 'lista' | 'tarjetas' } = {};
  private ambienteGaleriaPorIndice: Record<number, { base: string; izquierda: string; derecha: string }> = {};

  private suscripcionRuta?: Subscription;
  private suscripcionQuery?: Subscription;
  private temporizadorHora?: ReturnType<typeof setInterval>;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.actualizarHoraLocal();
    this.temporizadorHora = setInterval(() => {
      this.actualizarHoraLocal();
    }, 1000);

    this.suscripcionRuta = this.route.paramMap.subscribe((parametros) => {
      const slug = parametros.get('slug') ?? '';
      this.proyecto = obtenerProyectoPorSlug(slug);
      this.ambienteGaleriaPorIndice = {};
      this.siguienteProyecto = this.proyecto ? this.obtenerSiguienteProyecto(this.proyecto) : undefined;
      this.notificarActualizacionScroll();
    });

    this.suscripcionQuery = this.route.queryParamMap.subscribe((parametros) => {
      const filtro = parametros.get('filtro');
      const vista = parametros.get('vista');

      this.parametrosRetorno = {
        filtro: filtro === 'Todos' || filtro === 'Diseño' || filtro === 'Desarrollo' ? filtro : undefined,
        vista: vista === 'lista' || vista === 'tarjetas' ? vista : undefined
      };
    });
  }

  ngOnDestroy(): void {
    this.suscripcionRuta?.unsubscribe();
    this.suscripcionQuery?.unsubscribe();
    if (this.temporizadorHora) {
      clearInterval(this.temporizadorHora);
    }
  }

  obtenerSubtitulo(proyecto: Proyecto): string {
    return proyecto.detalle?.subtitulo ?? proyecto.servicio;
  }

  obtenerDescripcion(proyecto: Proyecto): string {
    return proyecto.detalle?.descripcion ??
      `Proyecto enfocado en ${proyecto.servicio.toLowerCase()} para ${proyecto.ubicacion}.`;
  }

  obtenerContexto(proyecto: Proyecto): string {
    return proyecto.detalle?.contexto ??
      'Este proyecto combina diseño e interacción para construir una experiencia clara y memorable.';
  }

  obtenerMiRol(proyecto: Proyecto): string[] {
    return proyecto.detalle?.miRol ?? [proyecto.servicio];
  }

  obtenerHerramientas(proyecto: Proyecto): string[] {
    return proyecto.detalle?.herramientas ?? ['Figma', 'Angular'];
  }

  obtenerCronologia(proyecto: Proyecto): string {
    return proyecto.detalle?.cronologia ?? `${proyecto.anio}`;
  }

  obtenerUrlEstudioCaso(proyecto: Proyecto): string {
    return proyecto.detalle?.urlEstudioCaso ?? proyecto.enlace ?? '#';
  }

  obtenerTextoBoton(proyecto: Proyecto): string {
    return proyecto.detalle?.textoBotonEstudio ?? 'Leer estudio de caso';
  }

  obtenerGaleria(proyecto: Proyecto): string[] {
    return proyecto.detalle?.galeria?.length ? proyecto.detalle.galeria : [proyecto.urlImagen];
  }

  obtenerEstilosBloqueImagen(proyecto: Proyecto, indice: number): Record<string, string> {
    const ambienteActual = this.ambienteGaleriaPorIndice[indice];
    const colorPredeterminado = '#070a12';

    return {
      '--ambient-base': ambienteActual?.base ?? colorPredeterminado,
      '--ambient-left': ambienteActual?.izquierda ?? colorPredeterminado,
      '--ambient-right': ambienteActual?.derecha ?? colorPredeterminado
    };
  }

  actualizarFondoAmbiental(evento: Event, indice: number): void {
    if (typeof document === 'undefined') {
      return;
    }

    const imagen = evento.target as HTMLImageElement | null;
    if (!imagen || !imagen.complete || !imagen.naturalWidth || !imagen.naturalHeight) {
      return;
    }

    const canvas = document.createElement('canvas');
    const ladoMuestra = 26;
    canvas.width = ladoMuestra;
    canvas.height = ladoMuestra;

    const contexto = canvas.getContext('2d', { willReadFrequently: true });
    if (!contexto) {
      return;
    }

    try {
      contexto.drawImage(imagen, 0, 0, ladoMuestra, ladoMuestra);
      const datos = contexto.getImageData(0, 0, ladoMuestra, ladoMuestra).data;

      const colorBase = this.calcularColorPromedio(datos, ladoMuestra, 0, ladoMuestra);
      const colorIzquierda = this.calcularColorPromedio(datos, ladoMuestra, 0, Math.floor(ladoMuestra * 0.45));
      const colorDerecha = this.calcularColorPromedio(datos, ladoMuestra, Math.ceil(ladoMuestra * 0.55), ladoMuestra);

      this.ambienteGaleriaPorIndice[indice] = {
        base: this.aRgbCss(this.ajustarColor(colorBase, 0.56, 0.92)),
        izquierda: this.aRgbCss(this.ajustarColor(colorIzquierda, 0.8, 1.05)),
        derecha: this.aRgbCss(this.ajustarColor(colorDerecha, 0.8, 1.05))
      };
    } catch {
      // Keep manual/default color when browser blocks pixel reading.
    }
  }

  private calcularColorPromedio(
    data: Uint8ClampedArray,
    dimension: number,
    inicioX: number,
    finX: number
  ): [number, number, number] {
    let r = 0;
    let g = 0;
    let b = 0;
    let total = 0;

    for (let y = 0; y < dimension; y += 1) {
      for (let x = inicioX; x < finX; x += 1) {
        const indice = (y * dimension + x) * 4;
        const alfa = data[indice + 3];
        if (alfa < 24) {
          continue;
        }

        r += data[indice];
        g += data[indice + 1];
        b += data[indice + 2];
        total += 1;
      }
    }

    if (!total) {
      return [7, 10, 18];
    }

    return [Math.round(r / total), Math.round(g / total), Math.round(b / total)];
  }

  private ajustarColor(
    color: [number, number, number],
    intensidad: number,
    saturacion: number
  ): [number, number, number] {
    const gris = (color[0] + color[1] + color[2]) / 3;
    const saturado = color.map((canal) => gris + (canal - gris) * saturacion) as [number, number, number];

    return saturado.map((canal) => this.limitColor(canal * intensidad)) as [number, number, number];
  }

  private aRgbCss([r, g, b]: [number, number, number]): string {
    return `rgb(${r}, ${g}, ${b})`;
  }

  private limitColor(valor: number): number {
    return Math.max(0, Math.min(255, Math.round(valor)));
  }

  private obtenerSiguienteProyecto(proyectoActual: Proyecto): Proyecto {
    const indiceActual = proyectosDePrueba.findIndex((proyecto) => proyecto.id === proyectoActual.id);
    if (indiceActual < 0) {
      return proyectosDePrueba[0];
    }

    const indiceSiguiente = (indiceActual + 1) % proyectosDePrueba.length;
    return proyectosDePrueba[indiceSiguiente];
  }

  private actualizarHoraLocal(): void {
    const hora = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    this.horaLocal = `${hora.replace(' AM', ' A.M.').replace(' PM', ' P.M.')} ECT`;
  }

  private notificarActualizacionScroll(): void {
    if (typeof window === 'undefined') {
      return;
    }

    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('app-scroll-top'));
      window.dispatchEvent(new Event('app-content-updated'));
    });
  }
}

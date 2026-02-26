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
      window.dispatchEvent(new Event('app-scroll-reinit'));
      window.dispatchEvent(new Event('app-content-updated'));
    });
  }
}

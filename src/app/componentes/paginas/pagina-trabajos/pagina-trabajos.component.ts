import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { proyectosDePrueba } from '../../../datos/proyectos-prueba.datos';
import { Proyecto } from '../../../modelos/proyecto.modelo';
import { PieContactoComponent } from '../../pie-contacto/pie-contacto.component';
import { TarjetaProyectoComponent } from '../../tarjeta-proyecto/tarjeta-proyecto.component';

type FiltroProyecto = 'Todos' | 'Diseño' | 'Desarrollo';
type VistaProyectos = 'lista' | 'tarjetas';

@Component({
  selector: 'app-pagina-trabajos',
  standalone: true,
  imports: [CommonModule, RouterLink, TarjetaProyectoComponent, PieContactoComponent],
  templateUrl: './pagina-trabajos.component.html',
  styleUrl: './pagina-trabajos.component.css'
})
export class PaginaTrabajosComponent implements OnInit, OnDestroy {
  filtros: FiltroProyecto[] = ['Todos', 'Diseño', 'Desarrollo'];
  filtroSeleccionado: FiltroProyecto = 'Todos';
  vistaSeleccionada: VistaProyectos = 'tarjetas';
  proyectos: Proyecto[] = proyectosDePrueba;
  parametrosNavegacion: { filtro?: FiltroProyecto; vista?: VistaProyectos } = {};

  private suscripcionParametros?: Subscription;

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.suscripcionParametros = this.route.queryParamMap.subscribe((parametros) => {
      const filtro = parametros.get('filtro');
      const vista = parametros.get('vista');

      if (filtro === 'Todos' || filtro === 'Diseño' || filtro === 'Desarrollo') {
        this.filtroSeleccionado = filtro;
      }

      if (vista === 'lista' || vista === 'tarjetas') {
        this.vistaSeleccionada = vista;
      }

      this.actualizarParametrosNavegacion();
    });
  }

  ngOnDestroy(): void {
    this.suscripcionParametros?.unsubscribe();
  }

  seleccionarFiltro(filtro: FiltroProyecto): void {
    this.filtroSeleccionado = filtro;
    this.actualizarRutaConEstado();
    this.limpiarFocoControles();
    this.notificarActualizacionContenido();
  }

  seleccionarVista(vista: VistaProyectos): void {
    this.vistaSeleccionada = vista;
    this.actualizarRutaConEstado();
    this.limpiarFocoControles();
    this.notificarActualizacionContenido();
    this.solicitarReinicioScroll();
  }

  obtenerTotalPorFiltro(filtro: FiltroProyecto): number {
    if (filtro === 'Todos') {
      return this.proyectosDestacados.length;
    }

    return this.proyectosDestacados.filter((proyecto) => proyecto.categoria === filtro).length;
  }

  get proyectosFiltrados(): Proyecto[] {
    const listaBase = this.proyectosDestacados;

    if (this.filtroSeleccionado === 'Todos') {
      return listaBase;
    }

    return listaBase.filter((proyecto) => proyecto.categoria === this.filtroSeleccionado);
  }

  get totalProyectos(): number {
    return this.proyectosOrdenadosPorFecha.length;
  }

  get proyectosDestacados(): Proyecto[] {
    return this.proyectosOrdenadosPorFecha.slice(0, 10);
  }

  private get proyectosOrdenadosPorFecha(): Proyecto[] {
    return [...this.proyectos].sort((proyectoA, proyectoB) => {
      if (proyectoB.anio !== proyectoA.anio) {
        return proyectoB.anio - proyectoA.anio;
      }

      return proyectoB.id - proyectoA.id;
    });
  }

  rastrearPorId(_indice: number, proyecto: Proyecto): number {
    return proyecto.id;
  }

  private notificarActualizacionContenido(): void {
    if (typeof window === 'undefined') {
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('app-content-updated'));
      });
    });
  }

  private limpiarFocoControles(): void {
    if (typeof document === 'undefined') {
      return;
    }

    const elementoActivo = document.activeElement;
    if (elementoActivo instanceof HTMLElement) {
      elementoActivo.blur();
    }
  }

  private solicitarReinicioScroll(): void {
    if (typeof window === 'undefined') {
      return;
    }

    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('app-scroll-reinit'));
    });
  }

  private actualizarRutaConEstado(): void {
    this.actualizarParametrosNavegacion();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.parametrosNavegacion,
      replaceUrl: true
    });
  }

  private actualizarParametrosNavegacion(): void {
    this.parametrosNavegacion = {
      filtro: this.filtroSeleccionado,
      vista: this.vistaSeleccionada
    };
  }
}
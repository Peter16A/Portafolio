import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { proyectosDePrueba } from '../../../datos/proyectos-prueba.datos';
import { Proyecto } from '../../../modelos/proyecto.modelo';
import { TarjetaProyectoComponent } from '../../tarjeta-proyecto/tarjeta-proyecto.component';

type FiltroProyecto = 'Todos' | 'Diseño' | 'Desarrollo';
type VistaProyectos = 'lista' | 'tarjetas';

@Component({
  selector: 'app-pagina-trabajos',
  standalone: true,
  imports: [CommonModule, RouterLink, TarjetaProyectoComponent],
  templateUrl: './pagina-trabajos.component.html',
  styleUrl: './pagina-trabajos.component.css'
})
export class PaginaTrabajosComponent implements OnInit, OnDestroy {
  correoContacto = 'avilesbaque@gmail.com';
  telefonoVisible = '+593 99 534 0179';
  telefonoEnlace = '+593995340179';
  horaLocalEcuador = '';

  private temporizadorHora?: ReturnType<typeof setInterval>;

  filtros: FiltroProyecto[] = ['Todos', 'Diseño', 'Desarrollo'];
  filtroSeleccionado: FiltroProyecto = 'Todos';
  vistaSeleccionada: VistaProyectos = 'lista';
  proyectos: Proyecto[] = proyectosDePrueba;

  ngOnInit(): void {
    this.actualizarHoraLocalEcuador();
    this.temporizadorHora = setInterval(() => {
      this.actualizarHoraLocalEcuador();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.temporizadorHora) {
      clearInterval(this.temporizadorHora);
    }
  }

  seleccionarFiltro(filtro: FiltroProyecto): void {
    this.filtroSeleccionado = filtro;
    this.limpiarFocoControles();
    this.notificarActualizacionContenido();
  }

  seleccionarVista(vista: VistaProyectos): void {
    this.vistaSeleccionada = vista;
    this.limpiarFocoControles();
    this.notificarActualizacionContenido();
    this.solicitarReinicioScroll();
  }

  obtenerTotalPorFiltro(filtro: FiltroProyecto): number {
    if (filtro === 'Todos') {
      return this.proyectos.length;
    }

    return this.proyectos.filter((proyecto) => proyecto.categoria === filtro).length;
  }

  get proyectosFiltrados(): Proyecto[] {
    if (this.filtroSeleccionado === 'Todos') {
      return this.proyectos;
    }

    return this.proyectos.filter((proyecto) => proyecto.categoria === this.filtroSeleccionado);
  }

  rastrearPorId(_indice: number, proyecto: Proyecto): number {
    return proyecto.id;
  }

  private actualizarHoraLocalEcuador(): void {
    const hora = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    this.horaLocalEcuador = `${hora.replace(' AM', ' A.M.').replace(' PM', ' P.M.')} ECT`;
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
}
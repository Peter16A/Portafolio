import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterOutlet } from '@angular/router';
import LocomotiveScroll from 'locomotive-scroll';
import { Subscription, filter } from 'rxjs';

interface EnlaceNavegacion {
  etiqueta: string;
  ruta: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('contenedorScroll') contenedorScroll?: ElementRef<HTMLElement>;

  enlacesNavegacion: EnlaceNavegacion[] = [
    { etiqueta: 'Inicio', ruta: '/' },
    { etiqueta: 'Trabajos', ruta: '/trabajos' },
    { etiqueta: 'Sobre mí', ruta: '/sobre-mi' },
    { etiqueta: 'Contacto', ruta: '/contacto' }
  ];

  menuAbierto = false;
  mostrarBotonFlotante = false;
  rutaActual = '';

  private desplazamientoSuave?: LocomotiveScroll;
  private temporizadoresActualizacion: ReturnType<typeof setTimeout>[] = [];
  private temporizadorReinicio?: ReturnType<typeof setTimeout>;
  private observadorMutaciones?: MutationObserver;
  private temporizadorMutaciones?: ReturnType<typeof setTimeout>;
  private temporizadorMagnetico?: ReturnType<typeof setTimeout>;
  private limpiezasMagnetico: Array<() => void> = [];
  private suscripcionRuta: Subscription;

  constructor(private router: Router, private ngZone: NgZone) {
    this.rutaActual = this.router.url;
    this.suscripcionRuta = this.router.events
      .pipe(filter((evento): evento is NavigationEnd | NavigationStart => evento instanceof NavigationEnd || evento instanceof NavigationStart))
      .subscribe((evento) => {
        if (evento instanceof NavigationStart) {
          this.desplazamientoSuave?.stop();
          return;
        }

        this.rutaActual = evento.urlAfterRedirects;
        this.menuAbierto = false;
        document.body.style.overflow = '';
        this.programarReinicioScrollSuave();
        this.programarEfectoMagnetico();
      });
  }

  ngAfterViewInit(): void {
    this.inicializarScrollSuave();
    setTimeout(() => this.sincronizarScrollSuave(false), 120);
    setTimeout(() => this.sincronizarScrollSuave(false), 420);
    this.programarEfectoMagnetico();
  }

  @HostListener('window:scroll')
  alDesplazarVentana(): void {
    this.mostrarBotonFlotante = window.scrollY > 120;
  }

  @HostListener('window:load')
  alCargarVentana(): void {
    this.sincronizarScrollSuave(false);
  }

  @HostListener('window:pageshow')
  alMostrarPagina(): void {
    this.sincronizarScrollSuave(false);
  }

  @HostListener('document:visibilitychange')
  alCambiarVisibilidad(): void {
    if (typeof document === 'undefined' || document.visibilityState !== 'visible') {
      return;
    }

    this.sincronizarScrollSuave(false);
  }

  @HostListener('window:app-content-updated')
  alActualizarContenido(): void {
    this.sincronizarScrollSuave(false);
  }

  @HostListener('window:app-scroll-reinit')
  alSolicitarReinicioScroll(): void {
    this.programarReinicioScrollSuave(false);
  }

  @HostListener('window:wheel')
  alUsarRueda(): void {
    this.verificarEstadoScrollSuave();
  }

  @HostListener('window:touchstart')
  alIniciarToque(): void {
    this.verificarEstadoScrollSuave();
  }

  @HostListener('window:resize')
  alRedimensionarVentana(): void {
    this.sincronizarScrollSuave(false);
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
    document.body.style.overflow = this.menuAbierto ? 'hidden' : '';
    if (this.menuAbierto) {
      this.desplazamientoSuave?.stop();
      return;
    }
    this.desplazamientoSuave?.start();
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
    document.body.style.overflow = '';
    this.desplazamientoSuave?.start();
  }

  esRutaActiva(ruta: string): boolean {
    return this.rutaActual === ruta;
  }

  get usarTextoOscuroEnEncabezado(): boolean {
    return this.rutaActual.startsWith('/trabajos') || this.rutaActual.startsWith('/sobre-mi');
  }

  ngOnDestroy(): void {
    this.suscripcionRuta.unsubscribe();
    this.limpiarTemporizadoresActualizacion();
    if (this.temporizadorReinicio) {
      clearTimeout(this.temporizadorReinicio);
    }
    this.detenerObservadorMutaciones();
    if (this.temporizadorMutaciones) {
      clearTimeout(this.temporizadorMutaciones);
    }
    if (this.temporizadorMagnetico) {
      clearTimeout(this.temporizadorMagnetico);
    }
    this.limpiarEfectoMagnetico();
    this.desplazamientoSuave?.destroy();
    document.body.style.overflow = '';
  }

  private inicializarScrollSuave(): void {
    if (!this.contenedorScroll || typeof window === 'undefined') {
      return;
    }

    this.desplazamientoSuave = new LocomotiveScroll({
      el: this.contenedorScroll.nativeElement,
      smooth: true,
      lerp: 0.038,
      multiplier: 0.92,
      touchMultiplier: 1.12,
      tablet: {
        smooth: true,
        lerp: 0.038,
        multiplier: 0.92,
        touchMultiplier: 1.12
      },
      smartphone: {
        smooth: true,
        lerp: 0.038,
        multiplier: 0.92,
        touchMultiplier: 1.12
      }
    });

    this.desplazamientoSuave.on('scroll', (evento: { scroll: { y: number } }) => {
      this.ngZone.run(() => {
        this.mostrarBotonFlotante = evento.scroll.y > 120;
      });
    });

    this.iniciarObservadorMutaciones();
    this.actualizarScrollSuave(true);
    this.vincularCargaImagenes();
  }

  private sincronizarScrollSuave(restablecerPosicion: boolean): void {
    if (!this.contenedorScroll || typeof window === 'undefined') {
      return;
    }

    if (!this.desplazamientoSuave) {
      this.inicializarScrollSuave();
      return;
    }

    if (!document.documentElement.classList.contains('has-scroll-smooth')) {
      this.reinicializarScrollSuave();
      return;
    }

    this.desplazamientoSuave.start();
    this.actualizarScrollSuave(restablecerPosicion);
    this.vincularCargaImagenes();
  }

  private reinicializarScrollSuave(): void {
    this.desplazamientoSuave?.destroy();
    this.desplazamientoSuave = undefined;
    this.detenerObservadorMutaciones();
    this.inicializarScrollSuave();
  }

  private programarReinicioScrollSuave(restablecerPosicion: boolean = true): void {
    if (this.temporizadorReinicio) {
      clearTimeout(this.temporizadorReinicio);
    }

    this.temporizadorReinicio = setTimeout(() => {
      this.reinicializarScrollSuave();
      this.sincronizarScrollSuave(restablecerPosicion);
    }, 60);
  }

  private verificarEstadoScrollSuave(): void {
    if (typeof document === 'undefined') {
      return;
    }

    if (!document.documentElement.classList.contains('has-scroll-smooth')) {
      this.reinicializarScrollSuave();
    }
  }

  private actualizarScrollSuave(restablecerPosicion: boolean): void {
    if (!this.desplazamientoSuave) {
      return;
    }

    this.habilitarRepeticionAnimaciones();
    this.limpiarTemporizadoresActualizacion();

    const retrasos = [80, 300, 900, 1800];
    retrasos.forEach((retraso, indice) => {
      const temporizador = setTimeout(() => {
        this.desplazamientoSuave?.update();
        if (restablecerPosicion && indice === 0) {
          this.desplazamientoSuave?.scrollTo(0, { duration: 0, disableLerp: true });
        }
      }, retraso);

      this.temporizadoresActualizacion.push(temporizador);
    });
  }

  private vincularCargaImagenes(): void {
    const contenedor = this.contenedorScroll?.nativeElement;
    if (!contenedor) {
      return;
    }

    const imagenes = contenedor.querySelectorAll('img');
    imagenes.forEach((imagen) => {
      if (imagen.complete) {
        return;
      }

      const alFinalizarCarga = () => {
        this.actualizarScrollSuave(false);
      };

      imagen.addEventListener('load', alFinalizarCarga, { once: true });
      imagen.addEventListener('error', alFinalizarCarga, { once: true });
    });
  }

  private habilitarRepeticionAnimaciones(): void {
    const contenedor = this.contenedorScroll?.nativeElement;
    if (!contenedor) {
      return;
    }

    const elementosAnimados = contenedor.querySelectorAll<HTMLElement>(
      '.animar-entrada, .animar-lateral, .animar-escala, .animar-reveal'
    );
    elementosAnimados.forEach((elemento) => {
      elemento.setAttribute('data-scroll-repeat', '');
      if (!elemento.hasAttribute('data-scroll')) {
        elemento.setAttribute('data-scroll', '');
      }
    });
  }

  private limpiarTemporizadoresActualizacion(): void {
    this.temporizadoresActualizacion.forEach((temporizador) => {
      clearTimeout(temporizador);
    });
    this.temporizadoresActualizacion = [];
  }

  private iniciarObservadorMutaciones(): void {
    const contenedor = this.contenedorScroll?.nativeElement;
    if (!contenedor || typeof MutationObserver === 'undefined') {
      return;
    }

    this.detenerObservadorMutaciones();

    this.observadorMutaciones = new MutationObserver(() => {
      if (this.temporizadorMutaciones) {
        clearTimeout(this.temporizadorMutaciones);
      }

      this.temporizadorMutaciones = setTimeout(() => {
        this.sincronizarScrollSuave(false);
      }, 120);
    });

    this.observadorMutaciones.observe(contenedor, {
      childList: true,
      subtree: true
    });
  }

  private detenerObservadorMutaciones(): void {
    this.observadorMutaciones?.disconnect();
    this.observadorMutaciones = undefined;
  }

  private programarEfectoMagnetico(): void {
    if (this.temporizadorMagnetico) {
      clearTimeout(this.temporizadorMagnetico);
    }

    this.temporizadorMagnetico = setTimeout(() => {
      this.configurarEfectoMagnetico();
    }, 140);
  }

  private configurarEfectoMagnetico(): void {
    this.limpiarEfectoMagnetico();

    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) {
      return;
    }

    const contenedor = this.contenedorScroll?.nativeElement;
    if (!contenedor) {
      return;
    }

    const selectorMagnetico = [
      'a.marca',
      'a.enlace-menu',
      'a.boton-redondo',
      'a.boton-mas',
      'a.cta-contacto',
      'button.boton-filtro',
      'button.boton-vista',
      'button.boton-archivo',
      'button.boton-enviar'
    ].join(',');

    const elementos = contenedor.querySelectorAll<HTMLElement>(selectorMagnetico);

    elementos.forEach((elemento) => {
      const fuerza = elemento.classList.contains('cta-contacto') || elemento.classList.contains('boton-redondo')
        ? 26
        : 16;

      const alMover = (evento: MouseEvent) => {
        const caja = elemento.getBoundingClientRect();
        const proporcionX = (evento.clientX - caja.left) / caja.width - 0.5;
        const proporcionY = (evento.clientY - caja.top) / caja.height - 0.5;
        elemento.style.setProperty('--magnet-x', `${proporcionX * fuerza}px`);
        elemento.style.setProperty('--magnet-y', `${proporcionY * fuerza}px`);
        elemento.style.setProperty('--magnet-x-inner', `${proporcionX * (fuerza * 0.62)}px`);
        elemento.style.setProperty('--magnet-y-inner', `${proporcionY * (fuerza * 0.62)}px`);
      };

      const alSalir = () => {
        elemento.style.setProperty('--magnet-x', '0px');
        elemento.style.setProperty('--magnet-y', '0px');
        elemento.style.setProperty('--magnet-x-inner', '0px');
        elemento.style.setProperty('--magnet-y-inner', '0px');
      };

      elemento.addEventListener('mousemove', alMover);
      elemento.addEventListener('mouseleave', alSalir);

      this.limpiezasMagnetico.push(() => {
        elemento.removeEventListener('mousemove', alMover);
        elemento.removeEventListener('mouseleave', alSalir);
        alSalir();
      });
    });
  }

  private limpiarEfectoMagnetico(): void {
    this.limpiezasMagnetico.forEach((limpiar) => limpiar());
    this.limpiezasMagnetico = [];
  }
}

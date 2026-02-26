import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterOutlet } from '@angular/router';
import LocomotiveScroll from 'locomotive-scroll';
import { Subscription, filter } from 'rxjs';

interface EnlaceNavegacion {
  etiqueta: string;
  ruta: string;
}

interface EventoScrollSuave {
  scroll: { y: number };
  limit?: { y: number };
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
  private temporizadorVigilanciaScroll?: ReturnType<typeof setInterval>;
  private limpiezasMagnetico: Array<() => void> = [];
  private posicionScrollActual = 0;
  private ultimoScrollY = 0;
  private desplazamientoCortina = 0;
  private baseCortina = 0;
  private aperturaCortina = 0;
  private suscripcionRuta: Subscription;
  private usarScrollSuave = true;

  constructor(private router: Router, private ngZone: NgZone) {
    this.rutaActual = this.router.url;
    this.suscripcionRuta = this.router.events
      .pipe(filter((evento): evento is NavigationEnd | NavigationStart => evento instanceof NavigationEnd || evento instanceof NavigationStart))
      .subscribe((evento) => {
        if (evento instanceof NavigationStart) {
          this.desplazamientoSuave?.stop();
          return;
        }

        this.rutaActual = this.normalizarRuta(evento.urlAfterRedirects);
        this.menuAbierto = false;
        document.body.style.overflow = '';
        this.posicionScrollActual = 0;
        this.ultimoScrollY = 0;
        this.restablecerCortinaFooter();
        this.programarReinicioScrollSuave(true, 0, false);
        this.programarEfectoMagnetico();
      });
  }

  ngAfterViewInit(): void {
    this.usarScrollSuave = this.debeUsarScrollSuave();
    this.inicializarScrollSuave();
    setTimeout(() => this.sincronizarScrollSuave(false), 120);
    setTimeout(() => this.sincronizarScrollSuave(false), 420);
    this.iniciarVigilanciaScrollSuave();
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
    this.programarReinicioScrollSuave(true, this.posicionScrollActual);
  }

  @HostListener('document:visibilitychange')
  alCambiarVisibilidad(): void {
    if (typeof document === 'undefined' || document.visibilityState !== 'visible') {
      return;
    }

    this.programarReinicioScrollSuave(true, this.posicionScrollActual);
  }

  @HostListener('window:focus')
  alRecuperarFocoVentana(): void {
    this.programarReinicioScrollSuave(true, this.posicionScrollActual);
  }

  @HostListener('window:app-content-updated')
  alActualizarContenido(): void {
    this.sincronizarScrollSuave(false);
  }

  @HostListener('window:app-scroll-reinit')
  alSolicitarReinicioScroll(): void {
    this.programarReinicioScrollSuave(false, this.posicionScrollActual, false);
  }

  @HostListener('window:app-scroll-top')
  alSolicitarScrollArriba(): void {
    this.programarReinicioScrollSuave(true, 0, false);
  }

  @HostListener('window:resize')
  alRedimensionarVentana(): void {
    const siguienteModoScrollSuave = this.debeUsarScrollSuave();
    if (siguienteModoScrollSuave !== this.usarScrollSuave) {
      this.usarScrollSuave = siguienteModoScrollSuave;
      if (!this.usarScrollSuave) {
        this.desplazamientoSuave?.destroy();
        this.desplazamientoSuave = undefined;
        this.detenerObservadorMutaciones();
      } else {
        this.inicializarScrollSuave();
      }
    }

    this.sincronizarScrollSuave(false);
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
    document.body.style.overflow = this.menuAbierto ? 'hidden' : '';
    if (this.menuAbierto) {
      this.desplazamientoSuave?.stop();
      return;
    }
    this.reanudarScrollDespuesDeCerrarMenu();
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
    document.body.style.overflow = '';
    this.reanudarScrollDespuesDeCerrarMenu();
  }

  esRutaActiva(ruta: string): boolean {
    return this.rutaActual === ruta;
  }

  get usarTextoOscuroEnEncabezado(): boolean {
    return this.rutaActual.startsWith('/trabajos') || this.rutaActual.startsWith('/sobre-mi') || this.rutaActual.startsWith('/archivo');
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
    if (this.temporizadorVigilanciaScroll) {
      clearInterval(this.temporizadorVigilanciaScroll);
    }
    this.limpiarEfectoMagnetico();
    this.desplazamientoSuave?.destroy();
    document.body.style.overflow = '';
  }

  private inicializarScrollSuave(): void {
    if (!this.contenedorScroll || typeof window === 'undefined' || !this.usarScrollSuave) {
      return;
    }

    this.desplazamientoSuave = new LocomotiveScroll({
      el: this.contenedorScroll.nativeElement,
      smooth: true,
      lerp: 0.03,
      multiplier: 1,
      touchMultiplier: 1.12,
      tablet: {
        smooth: true,
        lerp: 0.03,
        multiplier: 1,
        touchMultiplier: 1.12
      },
      smartphone: {
        smooth: true,
        lerp: 0.03,
        multiplier: 1,
        touchMultiplier: 1.12
      }
    });

    this.desplazamientoSuave.on('scroll', (evento: EventoScrollSuave) => {
      const posicionY = evento.scroll.y;
      const delta = posicionY - this.ultimoScrollY;
      const limiteRecorrido = typeof evento.limit?.y === 'number' ? evento.limit.y : undefined;
      this.ultimoScrollY = posicionY;
      this.posicionScrollActual = evento.scroll.y;
      const siguienteVisibilidadBoton = evento.scroll.y > 120;
      this.actualizarCortinaFooter(delta, posicionY, limiteRecorrido);

      if (siguienteVisibilidadBoton !== this.mostrarBotonFlotante) {
        this.ngZone.run(() => {
          this.mostrarBotonFlotante = siguienteVisibilidadBoton;
        });
      }
    });

    this.iniciarObservadorMutaciones();
    this.actualizarScrollSuave(true);
    this.vincularCargaImagenes();
  }

  private sincronizarScrollSuave(restablecerPosicion: boolean, posicionObjetivo: number = 0): void {
    if (!this.usarScrollSuave) {
      if (restablecerPosicion) {
        const posicionNormalizada = Math.max(posicionObjetivo, 0);
        window.scrollTo({ top: posicionNormalizada, behavior: 'auto' });
      }
      return;
    }

    if (!this.contenedorScroll || typeof window === 'undefined') {
      return;
    }

    if (!this.desplazamientoSuave) {
      this.inicializarScrollSuave();
      return;
    }

    this.desplazamientoSuave.start();
    if (!document.documentElement.classList.contains('has-scroll-smooth')) {
      this.desplazamientoSuave.update();
    }
    this.actualizarScrollSuave(restablecerPosicion, posicionObjetivo);
    this.vincularCargaImagenes();
  }

  private reinicializarScrollSuave(): void {
    this.desplazamientoSuave?.destroy();
    this.desplazamientoSuave = undefined;
    this.detenerObservadorMutaciones();
    this.inicializarScrollSuave();
  }

  private programarReinicioScrollSuave(
    restablecerPosicion: boolean = false,
    posicionObjetivo: number = 0,
    forzarReinicio: boolean = false
  ): void {
    if (this.temporizadorReinicio) {
      clearTimeout(this.temporizadorReinicio);
    }

    this.temporizadorReinicio = setTimeout(() => {
      if (forzarReinicio) {
        this.reinicializarScrollSuave();
      }
      this.sincronizarScrollSuave(restablecerPosicion, posicionObjetivo);
    }, 60);
  }

  private reactivarScrollSuaveSiHaceFalta(): void {
    if (typeof document === 'undefined' || !this.usarScrollSuave) {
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

    if (!this.menuAbierto) {
      this.desplazamientoSuave.start();
    }
  }

  private iniciarVigilanciaScrollSuave(): void {
    if (typeof window === 'undefined' || !this.usarScrollSuave) {
      return;
    }

    if (this.temporizadorVigilanciaScroll) {
      clearInterval(this.temporizadorVigilanciaScroll);
    }

    this.temporizadorVigilanciaScroll = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState !== 'visible' || this.menuAbierto) {
        return;
      }

      this.reactivarScrollSuaveSiHaceFalta();
    }, 18000);
  }

  private actualizarScrollSuave(restablecerPosicion: boolean, posicionObjetivo: number = 0): void {
    if (!this.desplazamientoSuave) {
      return;
    }

    if (restablecerPosicion) {
      const posicionNormalizada = Math.max(posicionObjetivo, 0);
      this.desplazamientoSuave.scrollTo(posicionNormalizada, { duration: 0, disableLerp: true });
      this.posicionScrollActual = posicionNormalizada;
    }

    this.habilitarRepeticionAnimaciones();
    this.limpiarTemporizadoresActualizacion();

    const retrasos = [120, 520];
    retrasos.forEach((retraso, indice) => {
      const temporizador = setTimeout(() => {
        this.desplazamientoSuave?.update();
        if (restablecerPosicion && indice === 0) {
          this.desplazamientoSuave?.scrollTo(Math.max(posicionObjetivo, 0), { duration: 0, disableLerp: true });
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
      'a.boton-archivo',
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

  private actualizarCortinaFooter(delta: number, posicionY: number, limiteRecorrido?: number): void {
    if (typeof document === 'undefined') {
      return;
    }

    const alturaContenido = this.contenedorScroll?.nativeElement.scrollHeight ?? document.documentElement.scrollHeight;
    const maximoRecorridoPorAltura = Math.max(alturaContenido - window.innerHeight, 1);
    const maximoRecorrido = Math.max(limiteRecorrido ?? 0, maximoRecorridoPorAltura, 1);
    const progreso = Math.max(0, Math.min(1, posicionY / maximoRecorrido));
    this.baseCortina = -Math.pow(progreso, 1.08) * 38;
    this.aperturaCortina = Math.min(16, Math.pow(progreso, 1.06) * 22);
    const reaccion = Math.max(-8, Math.min(8, -delta * 0.3));
    this.desplazamientoCortina = this.baseCortina + reaccion;
    this.aplicarDesplazamientoCortina();
  }

  private aplicarDesplazamientoCortina(): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.desplazamientoCortina = Math.max(-60, Math.min(20, this.desplazamientoCortina));
    const valor = `${this.desplazamientoCortina.toFixed(2)}px`;
    const apertura = `${this.aperturaCortina.toFixed(2)}px`;
    document.documentElement.style.setProperty('--desplazamiento-cortina-footer', valor);
    document.documentElement.style.setProperty('--dcf', valor);
    document.documentElement.style.setProperty('--apertura-cortina-footer', apertura);
  }

  private restablecerCortinaFooter(): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.baseCortina = 0;
    this.aperturaCortina = 0;
    this.desplazamientoCortina = 0;
    document.documentElement.style.setProperty('--desplazamiento-cortina-footer', '0px');
    document.documentElement.style.setProperty('--dcf', '0px');
    document.documentElement.style.setProperty('--apertura-cortina-footer', '0px');
  }

  private normalizarRuta(url: string): string {
    return url.split('#')[0].split('?')[0] || '/';
  }

  private reanudarScrollDespuesDeCerrarMenu(): void {
    if (typeof document !== 'undefined') {
      const elementoActivo = document.activeElement;
      if (elementoActivo instanceof HTMLElement) {
        elementoActivo.blur();
      }
    }

    requestAnimationFrame(() => {
      this.desplazamientoSuave?.start();
      this.desplazamientoSuave?.update();
      this.reactivarScrollSuaveSiHaceFalta();
    });
  }

  private debeUsarScrollSuave(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pantallaPequena = window.innerWidth < 700;

    return !(reducirMovimiento || pantallaPequena);
  }
}

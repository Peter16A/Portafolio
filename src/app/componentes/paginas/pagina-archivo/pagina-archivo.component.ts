import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { proyectosDePrueba } from '../../../datos/proyectos-prueba.datos';
import { Proyecto } from '../../../modelos/proyecto.modelo';
import { PieContactoComponent } from '../../pie-contacto/pie-contacto.component';

@Component({
  selector: 'app-pagina-archivo',
  standalone: true,
  imports: [CommonModule, RouterLink, PieContactoComponent],
  templateUrl: './pagina-archivo.component.html',
  styleUrl: './pagina-archivo.component.css'
})
export class PaginaArchivoComponent implements OnInit, OnDestroy {
  parametrosRetorno: { filtro?: 'Todos' | 'Diseño' | 'Desarrollo'; vista?: 'lista' | 'tarjetas' } = {};
  private suscripcionQuery?: Subscription;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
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
    this.suscripcionQuery?.unsubscribe();
  }

  get proyectosOrdenados(): Proyecto[] {
    return [...proyectosDePrueba].sort((proyectoA, proyectoB) => {
      if (proyectoB.anio !== proyectoA.anio) {
        return proyectoB.anio - proyectoA.anio;
      }

      return proyectoB.id - proyectoA.id;
    });
  }

  rastrearPorId(_indice: number, proyecto: Proyecto): number {
    return proyecto.id;
  }
}

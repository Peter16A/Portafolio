import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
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
export class PaginaArchivoComponent {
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

import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { proyectosDePrueba } from '../../../datos/proyectos-prueba.datos';
import { PieContactoComponent } from '../../pie-contacto/pie-contacto.component';

interface TrabajoDestacado {
  titulo: string;
  servicio: string;
  slug: string;
}

interface ProyectoGaleria {
  titulo: string;
  imagen: string;
}

@Component({
  selector: 'app-pagina-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink, PieContactoComponent],
  templateUrl: './pagina-inicio.component.html',
  styleUrl: './pagina-inicio.component.css'
})
export class PaginaInicioComponent implements OnInit {
  totalProyectos = proyectosDePrueba.length;
  trabajosDestacados: TrabajoDestacado[] = [];

  proyectosGaleria: ProyectoGaleria[] = [
    {
      titulo: 'Startpoint',
      imagen: '/Image/original-3301079672549d007c74c7cbce004e85.webp'
    },
    {
      titulo: 'Powertrain Timeline',
      imagen: '/Image/original-78e260f9e244eaebecb6c4298a2528d9.webp'
    },
    {
      titulo: 'Best Smile',
      imagen: '/Image/original-43ddb92af226d5692dc78e70f91ce9f1.gif'
    },
    {
      titulo: 'Pulse',
      imagen: '/Image/original-bc3aecb075a30cf4ae71a10bb0a9fcc0.webp'
    },
    {
      titulo: 'Ecommerce',
      imagen: '/Image/videoframe_10981.png'
    },
    {
      titulo: 'Editorial',
      imagen: '/Image/large-thumbnail20231227-639-18vvh7w.gif'
    },
    {
      titulo: 'Dope Shop',
      imagen: '/Image/3276a44dfc1c7d2bcccfd6871b23d2e5.webp'
    },
    {
      titulo: 'Chiara',
      imagen: '/Image/Frame%201.jpg'
    }
  ];

  galeriaPistaSuperior: ProyectoGaleria[] = [];
  galeriaPistaInferior: ProyectoGaleria[] = [];

  ngOnInit(): void {
    this.inicializarTrabajosDestacados();
    this.inicializarPistasGaleria();
  }

  private inicializarTrabajosDestacados(): void {
    this.trabajosDestacados = [...proyectosDePrueba]
      .sort((proyectoA, proyectoB) => {
        if (proyectoB.anio !== proyectoA.anio) {
          return proyectoB.anio - proyectoA.anio;
        }

        return proyectoB.id - proyectoA.id;
      })
      .slice(0, 4)
      .map((proyecto) => ({
        titulo: proyecto.titulo,
        servicio: proyecto.servicio,
        slug: proyecto.slug
      }));
  }

  private inicializarPistasGaleria(): void {
    const primeraFila = this.proyectosGaleria.slice(0, 4);
    const segundaFila = this.proyectosGaleria.slice(4, 8);

    this.galeriaPistaSuperior = [...primeraFila, ...primeraFila, ...primeraFila];
    this.galeriaPistaInferior = [...segundaFila, ...segundaFila, ...segundaFila];
  }
}
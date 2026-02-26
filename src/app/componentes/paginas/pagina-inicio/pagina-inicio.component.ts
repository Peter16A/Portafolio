import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

interface TrabajoDestacado {
  titulo: string;
  servicio: string;
}

interface ProyectoGaleria {
  titulo: string;
  imagen: string;
}

@Component({
  selector: 'app-pagina-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pagina-inicio.component.html',
  styleUrl: './pagina-inicio.component.css'
})
export class PaginaInicioComponent implements OnInit, OnDestroy {
  correoContacto = 'avilesbaque@gmail.com';
  telefonoVisible = '+593 99 534 0179';
  telefonoEnlace = '+593995340179';
  horaLocalEcuador = '';

  private temporizadorHora?: ReturnType<typeof setInterval>;

  trabajosDestacados: TrabajoDestacado[] = [
    { titulo: 'TWICE', servicio: 'Interacción y Desarrollo' },
    { titulo: 'The Damai', servicio: 'Diseño y Desarrollo' },
    { titulo: 'FABRIC™', servicio: 'Diseño y Desarrollo' },
    { titulo: 'Aanstekelijk', servicio: 'Diseño y Desarrollo' }
  ];

  proyectosGaleria: ProyectoGaleria[] = [
    {
      titulo: 'Startpoint',
      imagen: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Powertrain Timeline',
      imagen: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Best Smile',
      imagen: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Pulse',
      imagen: 'https://images.unsplash.com/photo-1620121478247-ec786b9be2fa?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Ecommerce',
      imagen: 'https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Editorial',
      imagen: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Dope Shop',
      imagen: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80'
    },
    {
      titulo: 'Chiara',
      imagen: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80'
    }
  ];

  galeriaPistaSuperior: ProyectoGaleria[] = [];
  galeriaPistaInferior: ProyectoGaleria[] = [];

  ngOnInit(): void {
    this.inicializarPistasGaleria();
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

  private actualizarHoraLocalEcuador(): void {
    const hora = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    this.horaLocalEcuador = `${hora.replace(' AM', ' A.M.').replace(' PM', ' P.M.')} ECT`;
  }

  private inicializarPistasGaleria(): void {
    const primeraFila = this.proyectosGaleria.slice(0, 4);
    const segundaFila = this.proyectosGaleria.slice(4, 8);

    this.galeriaPistaSuperior = [...primeraFila, ...primeraFila, ...primeraFila];
    this.galeriaPistaInferior = [...segundaFila, ...segundaFila, ...segundaFila];
  }
}
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { obtenerHoraLocalEcuador } from '../../utilidades/hora-local.util';

@Component({
  selector: 'app-pie-contacto',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pie-contacto.component.html',
  styleUrl: './pie-contacto.component.css'
})
export class PieContactoComponent implements OnInit, OnDestroy {
  correoContacto = 'avilesbaque@gmail.com';
  telefonoVisible = '+593 99 534 0179';
  telefonoEnlace = '+593995340179';
  horaLocalEcuador = '';

  private temporizadorHora?: ReturnType<typeof setInterval>;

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

  private actualizarHoraLocalEcuador(): void {
    this.horaLocalEcuador = obtenerHoraLocalEcuador();
  }
}

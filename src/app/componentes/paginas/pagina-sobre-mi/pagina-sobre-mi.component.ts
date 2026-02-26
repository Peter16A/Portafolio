import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagina-sobre-mi',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pagina-sobre-mi.component.html',
  styleUrl: './pagina-sobre-mi.component.css'
})
export class PaginaSobreMiComponent implements OnInit, OnDestroy {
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
    const hora = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    this.horaLocalEcuador = `${hora.replace(' AM', ' A.M.').replace(' PM', ' P.M.')} ECT`;
  }
}
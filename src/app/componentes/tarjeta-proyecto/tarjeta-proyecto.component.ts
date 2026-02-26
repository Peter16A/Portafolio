import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Proyecto } from '../../modelos/proyecto.modelo';

@Component({
  selector: 'app-tarjeta-proyecto',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tarjeta-proyecto.component.html',
  styleUrl: './tarjeta-proyecto.component.css'
})
export class TarjetaProyectoComponent {
  @Input({ required: true }) proyecto!: Proyecto;
}
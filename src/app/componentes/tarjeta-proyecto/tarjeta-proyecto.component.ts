import { Component, Input } from '@angular/core';
import { Proyecto } from '../../modelos/proyecto.modelo';

@Component({
  selector: 'app-tarjeta-proyecto',
  standalone: true,
  templateUrl: './tarjeta-proyecto.component.html',
  styleUrl: './tarjeta-proyecto.component.css'
})
export class TarjetaProyectoComponent {
  @Input({ required: true }) proyecto!: Proyecto;
}
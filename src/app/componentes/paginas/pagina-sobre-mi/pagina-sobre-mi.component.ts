import { NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { PieContactoComponent } from '../../pie-contacto/pie-contacto.component';
import { SKILLS_SOBRE_MI, SOFTWARE_SOBRE_MI } from '../../../datos/sobre-mi.datos';

@Component({
  selector: 'app-pagina-sobre-mi',
  standalone: true,
  imports: [NgFor, PieContactoComponent],
  templateUrl: './pagina-sobre-mi.component.html',
  styleUrl: './pagina-sobre-mi.component.css'
})
export class PaginaSobreMiComponent {
  readonly skills = SKILLS_SOBRE_MI;
  readonly software = SOFTWARE_SOBRE_MI;
}
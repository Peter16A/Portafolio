import { Component } from '@angular/core';
import { PieContactoComponent } from '../../pie-contacto/pie-contacto.component';

@Component({
  selector: 'app-pagina-sobre-mi',
  standalone: true,
  imports: [PieContactoComponent],
  templateUrl: './pagina-sobre-mi.component.html',
  styleUrl: './pagina-sobre-mi.component.css'
})
export class PaginaSobreMiComponent {}
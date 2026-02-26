import { Routes } from '@angular/router';
import { PaginaContactoComponent } from './componentes/paginas/pagina-contacto/pagina-contacto.component';
import { PaginaInicioComponent } from './componentes/paginas/pagina-inicio/pagina-inicio.component';
import { PaginaSobreMiComponent } from './componentes/paginas/pagina-sobre-mi/pagina-sobre-mi.component';
import { PaginaTrabajosComponent } from './componentes/paginas/pagina-trabajos/pagina-trabajos.component';

export const routes: Routes = [
	{ path: '', component: PaginaInicioComponent },
	{ path: 'trabajos', component: PaginaTrabajosComponent },
	{ path: 'sobre-mi', component: PaginaSobreMiComponent },
	{ path: 'contacto', component: PaginaContactoComponent },
	{ path: '**', redirectTo: '' }
];

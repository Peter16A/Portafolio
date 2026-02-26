import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-pagina-contacto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pagina-contacto.component.html',
  styleUrl: './pagina-contacto.component.css'
})
export class PaginaContactoComponent implements OnInit, OnDestroy {
  correoContacto = 'avilesbaque@gmail.com';
  telefonoVisible = '+593 99 534 0179';
  telefonoEnlace = '+593995340179';
  horaLocalEcuador = '';
  estadoEnvio: 'idle' | 'sending' | 'success' | 'error' = 'idle';
  mensajeEnvio = '';

  private formBuilder = inject(FormBuilder);
  private httpClient = inject(HttpClient);

  formularioContacto = this.formBuilder.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    organizacion: ['', [Validators.required, Validators.minLength(2)]],
    servicios: ['', [Validators.required, Validators.minLength(3)]],
    mensaje: ['', [Validators.required, Validators.minLength(10)]]
  });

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

  async enviarFormulario(): Promise<void> {
    if (this.formularioContacto.invalid) {
      this.formularioContacto.markAllAsTouched();
      this.estadoEnvio = 'error';
      this.mensajeEnvio = 'Completa todos los campos obligatorios antes de enviar.';
      return;
    }

    const { nombre, correo, organizacion, servicios, mensaje } = this.formularioContacto.getRawValue();

    this.estadoEnvio = 'sending';
    this.mensajeEnvio = 'Enviando mensaje...';

    try {
      await firstValueFrom(
        this.httpClient.post(
          'https://formsubmit.co/ajax/avilesbaque@gmail.com',
          {
            name: nombre,
            email: correo,
            organization: organizacion,
            services: servicios,
            message: mensaje,
            _subject: `Nuevo contacto web de ${nombre}`,
            _captcha: 'false'
          },
          {
            headers: {
              Accept: 'application/json'
            }
          }
        )
      );

      this.estadoEnvio = 'success';
      this.mensajeEnvio = '¡Mensaje enviado! Te responderé pronto.';
      this.formularioContacto.reset();
    } catch {
      this.estadoEnvio = 'error';
      this.mensajeEnvio = 'No se pudo enviar ahora. Intenta nuevamente en unos minutos.';
    }
  }

  esCampoInvalido(campo: 'nombre' | 'correo' | 'organizacion' | 'servicios' | 'mensaje'): boolean {
    const control = this.formularioContacto.get(campo);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  campoTieneContenido(campo: 'nombre' | 'correo' | 'organizacion' | 'servicios' | 'mensaje'): boolean {
    const valor = this.formularioContacto.get(campo)?.value;
    return typeof valor === 'string' && valor.trim().length > 0;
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
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Params } from '@angular/router';
import { RouterLink } from '@angular/router';
import { Proyecto } from '../../modelos/proyecto.modelo';

@Component({
  selector: 'app-tarjeta-proyecto',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './tarjeta-proyecto.component.html',
  styleUrl: './tarjeta-proyecto.component.css'
})
export class TarjetaProyectoComponent {
  @Input({ required: true }) proyecto!: Proyecto;
  @Input() queryParamsRetorno?: Params;

  private ambiente = {
    base: 'rgb(228, 228, 228)',
    izquierda: 'rgb(228, 228, 228)',
    derecha: 'rgb(228, 228, 228)'
  };

  estilosAmbientales(): Record<string, string> {
    return {
      '--ambient-base': this.ambiente.base,
      '--ambient-left': this.ambiente.izquierda,
      '--ambient-right': this.ambiente.derecha
    };
  }

  actualizarAmbiente(evento: Event): void {
    if (typeof document === 'undefined') {
      return;
    }

    const imagen = evento.target as HTMLImageElement | null;
    if (!imagen || !imagen.complete || !imagen.naturalWidth || !imagen.naturalHeight) {
      return;
    }

    const canvas = document.createElement('canvas');
    const ladoMuestra = 20;
    canvas.width = ladoMuestra;
    canvas.height = ladoMuestra;

    const contexto = canvas.getContext('2d', { willReadFrequently: true });
    if (!contexto) {
      return;
    }

    try {
      contexto.drawImage(imagen, 0, 0, ladoMuestra, ladoMuestra);
      const datos = contexto.getImageData(0, 0, ladoMuestra, ladoMuestra).data;

      const base = this.promedioColor(datos, ladoMuestra, 0, ladoMuestra);
      const izquierda = this.promedioColor(datos, ladoMuestra, 0, Math.floor(ladoMuestra * 0.5));
      const derecha = this.promedioColor(datos, ladoMuestra, Math.ceil(ladoMuestra * 0.5), ladoMuestra);

      this.ambiente = {
        base: this.aRgbCss(this.ajustar(base, 0.92, 1.03)),
        izquierda: this.aRgbCss(this.ajustar(izquierda, 1.05, 1.08)),
        derecha: this.aRgbCss(this.ajustar(derecha, 1.05, 1.08))
      };
    } catch {
      // Keep neutral frame color when pixel reading is blocked by CORS.
    }
  }

  private promedioColor(
    data: Uint8ClampedArray,
    dimension: number,
    inicioX: number,
    finX: number
  ): [number, number, number] {
    let r = 0;
    let g = 0;
    let b = 0;
    let total = 0;

    for (let y = 0; y < dimension; y += 1) {
      for (let x = inicioX; x < finX; x += 1) {
        const indice = (y * dimension + x) * 4;
        if (data[indice + 3] < 24) {
          continue;
        }

        r += data[indice];
        g += data[indice + 1];
        b += data[indice + 2];
        total += 1;
      }
    }

    if (!total) {
      return [228, 228, 228];
    }

    return [Math.round(r / total), Math.round(g / total), Math.round(b / total)];
  }

  private ajustar(
    color: [number, number, number],
    intensidad: number,
    saturacion: number
  ): [number, number, number] {
    const gris = (color[0] + color[1] + color[2]) / 3;
    const saturado = color.map((canal) => gris + (canal - gris) * saturacion) as [number, number, number];
    return saturado.map((canal) => this.limitar(canal * intensidad)) as [number, number, number];
  }

  private aRgbCss([r, g, b]: [number, number, number]): string {
    return `rgb(${r}, ${g}, ${b})`;
  }

  private limitar(valor: number): number {
    return Math.max(0, Math.min(255, Math.round(valor)));
  }
}
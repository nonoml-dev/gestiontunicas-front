import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize } from 'rxjs';

import { mensajeError } from '../../comun/mensaje-error';
import { Tunica } from '../../tunicas/tunica.models';
import { TunicasService } from '../../tunicas/tunicas.service';
import { SituacionHermano, TEXTO_TIPO_ALQUILER } from '../entrega.models';
import { EntregasService } from '../entregas.service';

/**
 * Tarjeta "Reparto 2027" de la ficha del hermano (DESIGN.md §7.5): lo que le toca en el reparto
 * abierto o el motivo exacto por el que no puede alquilar. Sin reparto abierto no se muestra.
 */
@Component({
  selector: 'app-tarjeta-reparto',
  imports: [MatCardModule, MatChipsModule, MatIconModule, MatProgressBarModule],
  templateUrl: './tarjeta-reparto.html',
  styleUrl: './tarjeta-reparto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaReparto {
  private readonly entregasService = inject(EntregasService);
  private readonly tunicasService = inject(TunicasService);

  readonly hermanoId = input.required<number>();

  protected readonly situacion = signal<SituacionHermano | null>(null);
  /** Su túnica (la reservada o la anterior), para mostrar sus medidas. */
  protected readonly suTunica = signal<Tunica | null>(null);
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly textoTipo = computed(() => {
    const tipo = this.situacion()?.tipo;
    return tipo ? TEXTO_TIPO_ALQUILER[tipo].toUpperCase() : null;
  });

  ngOnInit(): void {
    this.cargando.set(true);
    this.entregasService
      .situacion(this.hermanoId())
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (situacion) => this.mostrar(situacion),
        error: (err: unknown) => {
          // 409 = no hay ningún reparto abierto: la tarjeta no se muestra.
          if (!(err instanceof HttpErrorResponse && err.status === 409)) {
            this.error.set(mensajeError(err, 'No se ha podido saber qué le toca en el reparto.'));
          }
        },
      });
  }

  private mostrar(situacion: SituacionHermano): void {
    this.situacion.set(situacion);
    const tunicaId = situacion.tunicaReservadaId ?? situacion.tunicaAnteriorId;
    if (situacion.puedeAlquilar && situacion.tipo !== 'CAMBIO' && tunicaId !== null) {
      // Si falla, la tarjeta sigue mostrando el código sin las medidas.
      this.tunicasService
        .obtener(tunicaId)
        .subscribe({ next: (t) => this.suTunica.set(t), error: () => {} });
    }
  }
}

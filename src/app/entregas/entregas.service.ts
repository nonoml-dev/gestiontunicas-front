import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { SituacionHermano } from './entrega.models';

@Injectable({ providedIn: 'root' })
export class EntregasService {
  private readonly http = inject(HttpClient);

  /** Situación del hermano en el reparto abierto. Sin reparto abierto responde 409. */
  situacion(hermanoId: number): Observable<SituacionHermano> {
    return this.http.get<SituacionHermano>(`/api/v1/hermanos/${hermanoId}/situacion`);
  }
}

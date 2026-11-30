export type TipoAlquiler = 'RENOVACION' | 'NUEVA_ALTA' | 'CAMBIO';

export const TEXTO_TIPO_ALQUILER: Readonly<Record<TipoAlquiler, string>> = {
  RENOVACION: 'Renovación',
  NUEVA_ALTA: 'Nueva alta',
  CAMBIO: 'Cambio',
};

/** Qué le toca a un hermano en el reparto abierto o por qué no puede alquilar (SituacionHermanoDTO). */
export interface SituacionHermano {
  hermanoId: number;
  repartoId: number;
  repartoAnio: number;
  puedeAlquilar: boolean;
  /** Nulo si no puede alquilar. CAMBIO si ya tiene túnica en este reparto. */
  tipo: TipoAlquiler | null;
  /** Motivo exacto si no puede alquilar. */
  motivo: string | null;
  alquilerActivoId: number | null;
  tunicaActualCodigo: string | null;
  /** Túnica reservada para su renovación. */
  tunicaReservadaId: number | null;
  tunicaReservadaCodigo: string | null;
  /** Su antigua túnica: se propone primero si está libre. */
  tunicaAnteriorId: number | null;
  tunicaAnteriorCodigo: string | null;
  tunicaAnteriorDisponible: boolean;
  /** Si es false, al entregar se pide un teléfono (sale en el resguardo). */
  tieneTelefono: boolean;
}

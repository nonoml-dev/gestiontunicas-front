import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';

import { Tunica } from '../tunicas/tunica.models';
import { SituacionHermano } from './entrega.models';
import { TarjetaReparto } from './tarjeta-reparto/tarjeta-reparto';

const URL_SITUACION = '/api/v1/hermanos/5/situacion';

const situacion = (cambios: Partial<SituacionHermano> = {}): SituacionHermano => ({
  hermanoId: 5,
  repartoId: 1,
  repartoAnio: 2027,
  puedeAlquilar: true,
  tipo: 'NUEVA_ALTA',
  motivo: null,
  alquilerActivoId: null,
  tunicaActualCodigo: null,
  tunicaReservadaId: null,
  tunicaReservadaCodigo: null,
  tunicaAnteriorId: null,
  tunicaAnteriorCodigo: null,
  tunicaAnteriorDisponible: false,
  tieneTelefono: true,
  ...cambios,
});

const tunica: Tunica = {
  id: 9,
  codigo: '42',
  monaguillo: false,
  medidaCm: 158,
  dobladilloCm: 6,
  medidaTotalCm: 164,
  estado: 'RESERVADA',
  fechaAlta: '2026-11-24',
  fechaBaja: null,
  motivoBaja: null,
  fechaPropiedad: null,
  observaciones: null,
  piezas: [],
};

describe('TarjetaReparto', () => {
  let fixture: ComponentFixture<TarjetaReparto>;
  let http: HttpTestingController;
  const texto = () =>
    ((fixture.nativeElement as HTMLElement).textContent ?? '').replace(/\s+/g, ' ');

  function abrir(): void {
    TestBed.configureTestingModule({
      imports: [TarjetaReparto],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TarjetaReparto);
    fixture.componentRef.setInput('hermanoId', 5);
    fixture.detectChanges();
  }

  function responder(datos: SituacionHermano): void {
    http.expectOne(URL_SITUACION).flush(datos);
    fixture.detectChanges();
  }

  afterEach(() => http.verify());

  it('si no puede alquilar muestra el motivo exacto, sin chip de tipo', () => {
    abrir();
    responder(
      situacion({ puedeAlquilar: false, tipo: null, motivo: 'Sanción pendiente de 15,00 €' }),
    );

    expect(texto()).toContain('Reparto 2027');
    expect(texto()).toContain('Sanción pendiente de 15,00 €');
    expect(fixture.nativeElement.querySelector('.no-puede mat-icon')?.textContent).toContain(
      'block',
    );
    expect(fixture.nativeElement.querySelector('mat-chip')).toBeNull();
  });

  it('en una renovación muestra su túnica reservada con la medida total', () => {
    abrir();
    responder(situacion({ tipo: 'RENOVACION', tunicaReservadaId: 9, tunicaReservadaCodigo: '42' }));
    http.expectOne('/api/v1/tunicas/9').flush(tunica);
    fixture.detectChanges();

    expect(texto()).toContain('RENOVACIÓN');
    expect(texto()).toContain('Su túnica: nº 42 · 158 + 6 = 164 cm');
    expect(texto()).toContain('Reservada en este reparto');
  });

  it('en una nueva alta avisa si su túnica anterior ya no está libre', () => {
    abrir();
    responder(
      situacion({
        tunicaAnteriorId: 9,
        tunicaAnteriorCodigo: '42',
        tunicaAnteriorDisponible: false,
      }),
    );
    http.expectOne('/api/v1/tunicas/9').flush({ ...tunica, estado: 'ALQUILADA' });
    fixture.detectChanges();

    expect(texto()).toContain('NUEVA ALTA');
    expect(texto()).toContain('Su túnica anterior: nº 42');
    expect(texto()).toContain('Ahora no está libre');
  });

  it('si ya tiene túnica en el reparto, le toca un cambio', () => {
    abrir();
    responder(situacion({ tipo: 'CAMBIO', alquilerActivoId: 3, tunicaActualCodigo: '17' }));

    expect(texto()).toContain('CAMBIO');
    expect(texto()).toContain('Ya tiene la túnica nº 17');
  });

  it('avisa de que se pedirá un teléfono si la ficha no tiene ninguno', () => {
    abrir();
    responder(situacion({ tieneTelefono: false }));

    expect(texto()).toContain('se pedirá al entregar la túnica');
  });

  it('sin reparto abierto (409) no muestra nada', () => {
    abrir();
    http
      .expectOne(URL_SITUACION)
      .flush({ detail: 'No hay ningún reparto abierto' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();

    expect(texto().trim()).toBe('');
  });

  it('si falla por otro motivo lo dice', () => {
    abrir();
    http.expectOne(URL_SITUACION).flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();

    expect(texto()).toContain('No se ha podido saber qué le toca en el reparto.');
  });
});

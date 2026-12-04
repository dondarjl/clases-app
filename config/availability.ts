// Edita aquí tu disponibilidad. Horas en formato 24 h, zona horaria TZ.
// Claves: 0 = domingo, 1 = lunes ... 6 = sábado. Rangos [desde, hasta].
export const TZ = "Europe/Madrid";
export const CLASS_MINUTES = 60;   // duración de cada clase
export const DAYS_AHEAD = 7;       // cuántos días hacia delante se muestran
export const MIN_NOTICE_HOURS = 2; // antelación mínima para reservar

export const SCHEDULE: Record<number, [number, number][]> = {
  0: [[10, 14], [16, 18]],
  1: [[16, 20]],
  2: [[16, 20]],
  3: [[16, 20]],
  4: [[16, 20]],
  5: [[16, 20]],
  6: [[10, 14], [16, 18]],
};

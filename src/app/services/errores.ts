// Convierte el error del backend en un mensaje para mostrar en pantalla
export function mensajeDeError(error: any, porDefecto: string): string {
  if (error.status === 0) return 'No hay conexion con el servidor. Revise que el backend este corriendo.';
  if (error.status === 401) return 'La sesion vencio o su usuario no tiene un centro de salud asignado.';

  // validaciones de los Dto: { errors: { Campo: ['mensaje'] } }
  const validaciones = Object.values(error.error?.errors ?? {}).flat();
  if (validaciones.length > 0) return validaciones.join('. ');

  return error.error?.message ?? porDefecto;
}

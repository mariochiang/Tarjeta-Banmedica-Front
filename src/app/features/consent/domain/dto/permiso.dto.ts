export interface PermisoDto {
  token: string;
  nombre: string;
  descripcion: string;
  estado: 'AUTORIZADO' | 'SIN_AUTORIZACION';
  version?: string;
}